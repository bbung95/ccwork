import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TagFilter } from './TagFilter';

describe('TagFilter', () => {
  it('should render one chip per tag', () => {
    render(
      <TagFilter
        tags={['react', 'typescript']}
        selectedTags={[]}
        onToggleTag={vi.fn()}
        onClearFilter={vi.fn()}
      />,
    );
    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('typescript')).toBeInTheDocument();
  });

  it('should render nothing when tags is empty', () => {
    const { container } = render(
      <TagFilter tags={[]} selectedTags={[]} onToggleTag={vi.fn()} onClearFilter={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('should mark a chip as selected (aria-pressed) when its tag is in selectedTags', () => {
    render(
      <TagFilter
        tags={['react', 'typescript']}
        selectedTags={['react']}
        onToggleTag={vi.fn()}
        onClearFilter={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: 'react' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'typescript' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('should call onToggleTag with the tag when a chip is clicked', async () => {
    const onToggleTag = vi.fn();
    render(
      <TagFilter
        tags={['react', 'typescript']}
        selectedTags={[]}
        onToggleTag={onToggleTag}
        onClearFilter={vi.fn()}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'typescript' }));
    expect(onToggleTag).toHaveBeenCalledWith('typescript');
  });
});

describe('TagFilter — 필터 초기화 버튼 (#15)', () => {
  it('should NOT render the "필터 초기화" button when only one tag is selected', () => {
    render(
      <TagFilter
        tags={['react', 'typescript']}
        selectedTags={['react']}
        onToggleTag={vi.fn()}
        onClearFilter={vi.fn()}
      />,
    );
    expect(screen.queryByRole('button', { name: '필터 초기화' })).not.toBeInTheDocument();
  });

  it('should render the "필터 초기화" button when two or more tags are selected', () => {
    render(
      <TagFilter
        tags={['react', 'typescript']}
        selectedTags={['react', 'typescript']}
        onToggleTag={vi.fn()}
        onClearFilter={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: '필터 초기화' })).toBeInTheDocument();
  });

  it('should NOT render the "필터 초기화" button when no tag is selected', () => {
    render(
      <TagFilter
        tags={['react', 'typescript']}
        selectedTags={[]}
        onToggleTag={vi.fn()}
        onClearFilter={vi.fn()}
      />,
    );
    expect(screen.queryByRole('button', { name: '필터 초기화' })).not.toBeInTheDocument();
  });

  it('should call onClearFilter when the "필터 초기화" button is clicked', async () => {
    const onClearFilter = vi.fn();
    render(
      <TagFilter
        tags={['react', 'typescript']}
        selectedTags={['react', 'typescript']}
        onToggleTag={vi.fn()}
        onClearFilter={onClearFilter}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: '필터 초기화' }));
    expect(onClearFilter).toHaveBeenCalledTimes(1);
  });

  it('should hide the "필터 초기화" button after selection drops below two tags', () => {
    const { rerender } = render(
      <TagFilter
        tags={['react', 'typescript']}
        selectedTags={['react', 'typescript']}
        onToggleTag={vi.fn()}
        onClearFilter={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: '필터 초기화' })).toBeInTheDocument();

    rerender(
      <TagFilter
        tags={['react', 'typescript']}
        selectedTags={['react']}
        onToggleTag={vi.fn()}
        onClearFilter={vi.fn()}
      />,
    );

    expect(screen.queryByRole('button', { name: '필터 초기화' })).not.toBeInTheDocument();
  });
});
