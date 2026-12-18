import React, { useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import type { AuthUserState, WallPost } from '../types';
import { POST_TYPES } from '../constants';
import { ImageField } from '../components/ImageField';
import { SmartImage } from '../components/SmartImage';

interface WallPageProps {
  posts: WallPost[];
  user: AuthUserState | null;
  onCreatePost: (post: Omit<WallPost, 'id' | 'createdAt'>) => Promise<void>;
  onDeletePost: (id: string) => Promise<void>;
  onToast: (msg: string) => void;
}

export const WallPage: React.FC<WallPageProps> = ({
  posts,
  user,
  onCreatePost,
  onDeletePost,
  onToast,
}) => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [type, setType] = useState(POST_TYPES[0]);
  const [image, setImage] = useState('');
  const [posting, setPosting] = useState(false);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.isAdmin) return;
    if (!title.trim() || !body.trim()) {
      onToast('Vui lòng nhập đầy đủ tiêu đề và nội dung.');
      return;
    }
    setPosting(true);
    try {
      await onCreatePost({
        title: title.trim(),
        body: body.trim(),
        type,
        image,
        authorName: user.displayName || 'Ban quản trị Minh Đức',
        authorUid: user.uid,
      });
      setTitle('');
      setBody('');
      setImage('');
      onToast('Đã đăng bài lên tường trường.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không thể đăng bài.');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="space-y-5 animate-page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c39a58] font-semibold mb-1.5">
            CAMPUS SOCIAL · 校园墙
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#24332e]">
            Tường trường
          </h1>
          <p className="text-xs text-[#69756d] leading-relaxed max-w-2xl mt-1.5">
            Bảng tin, confession, thông báo và các tình tiết nhập vai. Bắt nạt, đánh nhau, đối đầu, cô lập hay trả thù có thể xuất hiện trong cốt truyện hư cấu.
          </p>
        </div>
        <span className="text-xs font-semibold text-[#294b40]">Campus Board</span>
      </div>

      {!user?.isAdmin ? (
        <div className="bg-[#f1f2ee] border border-[#e3e5df] rounded-xl px-4 py-3 text-xs text-[#59655d]">
          Chỉ quản trị viên (<b>yui300910@gmail.com</b>) mới có quyền đăng, chỉnh sửa hoặc xóa nội dung trên tường trường.
        </div>
      ) : (
        <form onSubmit={handlePublish} className="md-card p-5 sm:p-6 space-y-4">
          <div className="flex items-baseline justify-between">
            <h3 className="font-display text-lg font-semibold text-[#24332e]">
              Đăng thông báo / bài viết
            </h3>
            <span className="text-[10px] tracking-wider uppercase text-[#7c867f]">New Post</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_200px] gap-3">
            <div>
              <label className="md-label">Tiêu đề</label>
              <input
                className="md-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Nhập tiêu đề bài viết..."
              />
            </div>
            <div>
              <label className="md-label">Chuyên mục</label>
              <select
                className="md-input"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                {POST_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="md-label">Nội dung</label>
            <textarea
              rows={4}
              className="md-input resize-y"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Soạn nội dung thông báo, sự kiện hoặc tình tiết role..."
            />
          </div>
          <ImageField
            label="Ảnh đính kèm (tùy chọn)"
            value={image}
            onChange={setImage}
            maxDimension={820}
          />
          <div className="flex justify-end">
            <button type="submit" disabled={posting} className="md-btn md-btn-primary">
              <Send className="w-3.5 h-3.5" />
              {posting ? 'Đang đăng...' : 'Đăng bài'}
            </button>
          </div>
        </form>
      )}

      {posts.length === 0 ? (
        <div className="md-card p-10 text-center text-xs text-[#69756d]">
          <div className="font-display text-xl text-[#24332e] mb-1">
            Tường trường chưa có bài viết
          </div>
          Chưa có thông báo, confession hoặc tình tiết role nào được đăng.
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((p) => (
            <article key={p.id} className="md-card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#e8ede7] text-[#294b40] font-cn text-lg grid place-items-center shrink-0">
                    明
                  </div>
                  <div>
                    <h4 className="font-semibold text-[15px] text-[#24332e]">{p.title}</h4>
                    <div className="text-[11px] text-[#7c867f] mt-0.5">
                      {p.type} · {p.authorName} ·{' '}
                      {new Date(p.createdAt).toLocaleString('vi-VN')}
                    </div>
                  </div>
                </div>
                {user?.isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Xóa bài viết "${p.title}"?`)) {
                        void onDeletePost(p.id);
                      }
                    }}
                    className="md-btn md-btn-danger py-1 px-2 text-xs"
                    aria-label="Xóa bài"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <p className="text-[13px] text-[#35443c] leading-relaxed whitespace-pre-wrap mt-4">
                {p.body}
              </p>
              {p.image && (
                <div className="mt-4 rounded-xl overflow-hidden border border-[#e5e1d7]">
                  <SmartImage
                    src={p.image}
                    alt={p.title}
                    fallbackLabel={p.title}
                    className="w-full max-h-[420px] object-cover"
                  />
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
