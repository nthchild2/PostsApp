import { render, screen } from '@testing-library/react-native';
import type { Comment } from '@/services/posts';
import { CommentRow } from './CommentRow';

const comment: Comment = { postId: 1, id: 1, name: ' ada lovelace', email: 'ada@example.com', body: 'Hello\nthere' };

describe('CommentRow', () => {
  it('shows who wrote it, their email and the comment as one line of text', async () => {
    await render(<CommentRow comment={comment} />);

    expect(screen.getByText(' ada lovelace')).toBeOnTheScreen();
    expect(screen.getByText('ada@example.com')).toBeOnTheScreen();
    expect(screen.getByText('Hello there')).toBeOnTheScreen();
  });

  it("shows the commenter's initial, uppercased", async () => {
    await render(<CommentRow comment={comment} />);

    expect(screen.getByText('A')).toBeOnTheScreen();
  });

  it('reads as one element, without the initial', async () => {
    await render(<CommentRow comment={comment} />);

    expect(screen.getByLabelText(' ada lovelace, ada@example.com. Hello there')).toBeOnTheScreen();
  });

  it("uses a caller's accessibility label over its own", async () => {
    await render(<CommentRow comment={comment} aria-label="Comment from Ada" />);

    expect(screen.getByLabelText('Comment from Ada')).toBeOnTheScreen();
  });
});
