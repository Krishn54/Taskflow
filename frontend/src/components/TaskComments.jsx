
import { useEffect, useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import api from "../services/api.js";
import socket from "../services/socket";
export default function TaskComments({ taskId }) {
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchComments = async () => {
    try {
      setError("");
      const response = await api.get(`/comments/task/${taskId}`);
      setComments(response.data.comments || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load comments"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [taskId]);
  useEffect(() => {
  const handleNewComment = ({ taskId: eventTaskId, comment }) => {
    if (eventTaskId !== taskId) return;

    setComments((prev) => {
      if (prev.some((item) => item._id === comment._id)) {
        return prev;
      }

      return [...prev, comment];
    });
  };

  socket.on("newComment", handleNewComment);

  return () => {
    socket.off("newComment", handleNewComment);
  };
}, [taskId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim() || submitting) return;

    try {
      setSubmitting(true);
      setError("");

      const response = await api.post(
        `/comments/task/${taskId}`,
        { content: content.trim() }
      );

      setComments((prev) => [...prev, response.data.comment]);
      setContent("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add comment"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="mt-4 border-t border-white/10 pt-4"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
        <MessageSquare size={15} className="text-violet-400" />
        Comments ({comments.length})
      </h4>

      {loading ? (
        <p className="text-xs text-slate-500">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-xs text-slate-500">
          No comments yet. Start the discussion.
        </p>
      ) : (
        <div className="mb-4 max-h-48 space-y-3 overflow-y-auto">
          {comments.map((comment) => (
            <div
              key={comment._id}
              className="rounded-lg bg-white/5 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-violet-300">
                  {comment.user?.name || "Unknown user"}
                </span>

                <span className="text-[10px] text-slate-500">
                  {new Date(comment.createdAt).toLocaleString()}
                </span>
              </div>

              <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-5 text-slate-300">
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="mb-3 text-xs text-rose-400">{error}</p>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment..."
          maxLength={2000}
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#09090F] px-3 py-2 text-xs text-white outline-none focus:border-violet-500"
        />

        <button
          type="submit"
          disabled={!content.trim() || submitting}
          className="flex items-center justify-center rounded-lg bg-violet-600 px-3 text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}
