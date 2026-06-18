import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NoteList } from './NoteList';
import type { Note } from '../types/note';

vi.mock('../context/NotesContext', () => ({
  useNotes: vi.fn(),
}));

import { useNotes } from '../context/NotesContext';

const mockUseNotes = vi.mocked(useNotes);

const makeNote = (overrides: Partial<Note> = {}): Note => ({
  id: '1',
  title: 'T',
  content: '',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  tags: [],
  ...overrides,
});

const mockContext = (notes: Note[]) => ({
  notes,
  loading: false,
  error: null,
  createNote: vi.fn(),
  updateNote: vi.fn(),
  deleteNote: vi.fn(),
});

describe('NoteList', () => {
  beforeEach(() => {
    mockUseNotes.mockReturnValue(mockContext([]));
  });

  it('should render TagFilter with tag chips when notes have tags', () => {
    const notes = [
      makeNote({ id: '1', tags: ['react'] }),
      makeNote({ id: '2', tags: ['typescript'] }),
    ];
    mockUseNotes.mockReturnValue(mockContext(notes));

    render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

    expect(screen.getByTestId('tag-filter')).toBeInTheDocument();
    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('typescript')).toBeInTheDocument();
  });

  it('should not render TagFilter when no note has tags', () => {
    const notes = [makeNote({ id: '1', tags: [] }), makeNote({ id: '2', tags: [] })];
    mockUseNotes.mockReturnValue(mockContext(notes));

    render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

    expect(screen.queryByTestId('tag-filter')).not.toBeInTheDocument();
  });

  it('should render TagFilter above the note items in DOM order', () => {
    const notes = [makeNote({ id: '1', title: 'First Note', tags: ['react'] })];
    mockUseNotes.mockReturnValue(mockContext(notes));

    render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

    const tagFilter = screen.getByTestId('tag-filter');
    const noteItemTitle = screen.getByText('First Note');

    // noteItem이 tagFilter '뒤'에 위치해야 한다 (TagFilter가 상단)
    expect(
      tagFilter.compareDocumentPosition(noteItemTitle) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('should remove a tag chip after the note exclusively owning that tag is deleted', () => {
    const notes = [
      makeNote({ id: '1', title: 'A', tags: ['react'] }),
      makeNote({ id: '2', title: 'B', tags: ['vue'] }),
    ];
    mockUseNotes.mockReturnValue(mockContext(notes));

    const { rerender } = render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);
    expect(screen.getByText('vue')).toBeInTheDocument();

    // 'vue'를 단독 보유한 노트를 삭제한 상태로 갱신 → 리렌더
    mockUseNotes.mockReturnValue(mockContext([makeNote({ id: '1', title: 'A', tags: ['react'] })]));
    rerender(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

    expect(screen.queryByText('vue')).not.toBeInTheDocument();
    expect(screen.getByText('react')).toBeInTheDocument();
  });

  it('should render only notes matching the selected tag after a chip is clicked', async () => {
    const notes = [
      makeNote({ id: '1', title: 'Note React', tags: ['react'] }),
      makeNote({ id: '2', title: 'Note Vue', tags: ['vue'] }),
    ];
    mockUseNotes.mockReturnValue(mockContext(notes));

    render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'react' }));

    expect(screen.getByText('Note React')).toBeInTheDocument();
    expect(screen.queryByText('Note Vue')).not.toBeInTheDocument();
  });

  it('should render all notes again after the selected chip is clicked off', async () => {
    const notes = [
      makeNote({ id: '1', title: 'Note React', tags: ['react'] }),
      makeNote({ id: '2', title: 'Note Vue', tags: ['vue'] }),
    ];
    mockUseNotes.mockReturnValue(mockContext(notes));

    render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

    const chip = screen.getByRole('button', { name: 'react' });
    await userEvent.click(chip);
    expect(screen.queryByText('Note Vue')).not.toBeInTheDocument();

    await userEvent.click(chip);
    expect(screen.getByText('Note Vue')).toBeInTheDocument();
  });

  it('should keep the filter selection when selectedNoteId changes', async () => {
    const notes = [
      makeNote({ id: '1', title: 'Note React', tags: ['react'] }),
      makeNote({ id: '2', title: 'Note Vue', tags: ['vue'] }),
    ];
    mockUseNotes.mockReturnValue(mockContext(notes));

    const { rerender } = render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'react' }));
    expect(screen.queryByText('Note Vue')).not.toBeInTheDocument();

    // 노트 선택(selectedNoteId 변경) → 필터 상태 유지
    rerender(<NoteList selectedNoteId="1" onSelect={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'react' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText('Note Vue')).not.toBeInTheDocument();
  });

  const FILTER_EMPTY_MESSAGE = '선택한 태그와 일치하는 노트가 없습니다.';
  const NO_NOTES_MESSAGE = '노트가 없습니다';

  describe('필터 빈 상태 메시지', () => {
    it('should render "선택한 태그와 일치하는 노트가 없습니다." when a tag is selected and no note matches the OR condition', async () => {
      const notes = [
        makeNote({ id: '1', title: 'Note React', tags: ['react'] }),
        makeNote({ id: '2', title: 'Note Vue', tags: ['vue'] }),
      ];
      mockUseNotes.mockReturnValue(mockContext(notes));

      render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

      // 'react'를 선택 후 'react' 노트까지 매칭 0개로 만들기 위해
      // 두 노트 모두 'vue'만 갖도록 구성하는 대신, react 선택 시 매칭은 1개이므로
      // 매칭 0개를 만들기 위해 노트들이 선택 태그를 보유하지 않도록 설계한다.
      // react/vue 칩이 모두 떠 있으나, react 노트를 삭제해 매칭 0개를 유도한다.
      mockUseNotes.mockReturnValue(
        mockContext([makeNote({ id: '2', title: 'Note Vue', tags: ['vue'] })]),
      );
      await userEvent.click(screen.getByRole('button', { name: 'react' }));

      expect(screen.getByText(FILTER_EMPTY_MESSAGE)).toBeInTheDocument();
    });

    it('should hide the filter empty message and render all notes again when the selected chip is clicked off', async () => {
      const notes = [
        makeNote({ id: '1', title: 'Note React', tags: ['react'] }),
        makeNote({ id: '2', title: 'Note Vue', tags: ['vue'] }),
      ];
      mockUseNotes.mockReturnValue(mockContext(notes));

      const { rerender } = render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

      // 'react' 선택 → react 노트가 삭제된 데이터로 갱신 → 매칭 0개(필터 빈 상태)
      await userEvent.click(screen.getByRole('button', { name: 'react' }));
      mockUseNotes.mockReturnValue(
        mockContext([makeNote({ id: '2', title: 'Note Vue', tags: ['vue'] })]),
      );
      rerender(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

      // 필터 빈 상태 메시지가 표시되고 노트는 보이지 않는다 (Red에서 실패해야 함)
      expect(screen.getByText(FILTER_EMPTY_MESSAGE)).toBeInTheDocument();
      expect(screen.queryByText('Note Vue')).not.toBeInTheDocument();

      // react 노트를 복원한 데이터로 되돌리면 선택('react')과 매칭되어
      // 빈 상태 메시지가 사라지고 노트가 다시 표시된다
      mockUseNotes.mockReturnValue(mockContext(notes));
      rerender(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

      expect(screen.queryByText(FILTER_EMPTY_MESSAGE)).not.toBeInTheDocument();
      expect(screen.getByText('Note React')).toBeInTheDocument();
    });

    it('should render the existing "노트가 없습니다" empty state (not the filter empty message) when there are no notes and no tag is selected', () => {
      mockUseNotes.mockReturnValue(mockContext([]));

      render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

      expect(screen.getByText(NO_NOTES_MESSAGE)).toBeInTheDocument();
      expect(screen.queryByText(FILTER_EMPTY_MESSAGE)).not.toBeInTheDocument();
    });

    it('should NOT render the filter empty message when no tag is selected even though some notes exist', () => {
      const notes = [
        makeNote({ id: '1', title: 'Note React', tags: ['react'] }),
        makeNote({ id: '2', title: 'Note Vue', tags: ['vue'] }),
      ];
      mockUseNotes.mockReturnValue(mockContext(notes));

      render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

      expect(screen.queryByText(FILTER_EMPTY_MESSAGE)).not.toBeInTheDocument();
    });

    it('should NOT render the filter empty message when a selected tag matches at least one note', async () => {
      const notes = [
        makeNote({ id: '1', title: 'Note React', tags: ['react'] }),
        makeNote({ id: '2', title: 'Note Vue', tags: ['vue'] }),
      ];
      mockUseNotes.mockReturnValue(mockContext(notes));

      render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

      await userEvent.click(screen.getByRole('button', { name: 'react' }));

      expect(screen.queryByText(FILTER_EMPTY_MESSAGE)).not.toBeInTheDocument();
      expect(screen.getByText('Note React')).toBeInTheDocument();
    });

    it('should keep showing the TagFilter chips while the filter empty message is displayed', async () => {
      const notes = [
        makeNote({ id: '1', title: 'Note React', tags: ['react'] }),
        makeNote({ id: '2', title: 'Note Vue', tags: ['vue'] }),
      ];
      mockUseNotes.mockReturnValue(mockContext(notes));

      render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

      mockUseNotes.mockReturnValue(
        mockContext([makeNote({ id: '2', title: 'Note Vue', tags: ['vue'] })]),
      );
      await userEvent.click(screen.getByRole('button', { name: 'react' }));

      expect(screen.getByText(FILTER_EMPTY_MESSAGE)).toBeInTheDocument();
      expect(screen.getByTestId('tag-filter')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'vue' })).toBeInTheDocument();
    });

    it('should render the filter empty message exactly once (not alongside the "노트가 없습니다" message) when a tag is selected but unmatched', async () => {
      const notes = [
        makeNote({ id: '1', title: 'Note React', tags: ['react'] }),
        makeNote({ id: '2', title: 'Note Vue', tags: ['vue'] }),
      ];
      mockUseNotes.mockReturnValue(mockContext(notes));

      render(<NoteList selectedNoteId={null} onSelect={vi.fn()} />);

      mockUseNotes.mockReturnValue(
        mockContext([makeNote({ id: '2', title: 'Note Vue', tags: ['vue'] })]),
      );
      await userEvent.click(screen.getByRole('button', { name: 'react' }));

      expect(screen.getAllByText(FILTER_EMPTY_MESSAGE)).toHaveLength(1);
      expect(screen.queryByText(NO_NOTES_MESSAGE)).not.toBeInTheDocument();
    });
  });
});
