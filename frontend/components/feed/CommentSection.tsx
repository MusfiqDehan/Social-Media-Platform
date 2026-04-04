"use client";

import { useState, useRef } from "react";
import { apiFetch } from "@/lib/api";
import type { Comment, Reply, PaginatedResponse } from "@/lib/types";

interface CommentSectionProps {
  postId: string;
  comments: Comment[];
  onCommentAdded: (comment: Comment) => void;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  const d = Math.floor(hr / 24);
  return `${d}d`;
}

function CommentItem({
  comment,
  postId,
}: {
  comment: Comment;
  postId: string;
}) {
  const [replies, setReplies] = useState<Reply[]>(comment.replies || []);
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [showAllReplies, setShowAllReplies] = useState(false);
  const replyRef = useRef<HTMLTextAreaElement>(null);

  const submitReply = async () => {
    if (!replyText.trim()) return;
    try {
      const res = await apiFetch<Reply>(
        `/interactions/comments/${comment.id}/replies/`,
        {
          method: "POST",
          body: JSON.stringify({ content: replyText }),
        }
      );
      setReplies((prev) => [...prev, res]);
      setReplyText("");
      setShowReplyInput(false);
      setShowAllReplies(true);
    } catch {
      // ignore
    }
  };

  const loadReplies = async () => {
    if (replies.length === 0) {
      try {
        const res = await apiFetch<PaginatedResponse<Reply>>(
          `/interactions/comments/${comment.id}/replies/`
        );
        setReplies(res.results);
      } catch {
        // ignore
      }
    }
    setShowAllReplies(!showAllReplies);
  };

  return (
    <div className="_feed_inner_comment_box _padd_r24 _padd_l24 _mar_b16">
      <div className="_feed_inner_comment_box_image">
        <img
          src={comment.author_avatar || "/images/post_img.png"}
          alt=""
          className="_comment_img"
        />
      </div>
      <div className="_feed_inner_comment_box_content">
        <div className="_feed_inner_comment_box_content_top">
          <h4 className="_feed_inner_comment_box_content_title">
            {comment.author_name}
          </h4>
          <span className="_feed_inner_comment_box_content_time">
            {timeAgo(comment.created_at)}
          </span>
        </div>
        <p className="_feed_inner_comment_box_content_para">{comment.content}</p>
        <div className="_feed_inner_comment_box_content_bottom">
          <button
            className="_feed_inner_comment_box_content_link"
            onClick={() => {
              setShowReplyInput(!showReplyInput);
              setTimeout(() => replyRef.current?.focus(), 100);
            }}
          >
            Reply
          </button>
          {(comment.replies?.length > 0 || replies.length > 0) && (
            <button
              className="_feed_inner_comment_box_content_link"
              onClick={loadReplies}
            >
              {showAllReplies ? "Hide" : "View"} Replies ({replies.length})
            </button>
          )}
        </div>
        {showAllReplies &&
          replies.map((reply) => (
            <div
              key={reply.id}
              className="_feed_inner_comment_box _mar_t8"
            >
              <div className="_feed_inner_comment_box_image">
                <img
                  src={reply.author_avatar || "/images/post_img.png"}
                  alt=""
                  className="_comment_img"
                />
              </div>
              <div className="_feed_inner_comment_box_content">
                <div className="_feed_inner_comment_box_content_top">
                  <h4 className="_feed_inner_comment_box_content_title">
                    {reply.author_name}
                  </h4>
                  <span className="_feed_inner_comment_box_content_time">
                    {timeAgo(reply.created_at)}
                  </span>
                </div>
                <p className="_feed_inner_comment_box_content_para">
                  {reply.content}
                </p>
              </div>
            </div>
          ))}
        {showReplyInput && (
          <div className="_feed_inner_comment_write _mar_t8">
            <textarea
              ref={replyRef}
              className="_feed_inner_comment_write_input"
              placeholder="Write a reply..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submitReply();
                }
              }}
            />
            <button
              className="_feed_inner_comment_write_btn"
              onClick={submitReply}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="currentColor"
                viewBox="0 0 16 16"
              >
                <path d="M15.854.146a.5.5 0 01.11.54l-5.819 14.547a.75.75 0 01-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 01.124-1.33L15.314.037a.5.5 0 01.54.11z" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CommentSection({
  postId,
  comments,
  onCommentAdded,
}: CommentSectionProps) {
  const [commentText, setCommentText] = useState("");

  const submitComment = async () => {
    if (!commentText.trim()) return;
    try {
      const res = await apiFetch<Comment>(
        `/interactions/comments/?post_id=${postId}`,
        {
          method: "POST",
          body: JSON.stringify({ content: commentText }),
        }
      );
      onCommentAdded(res);
      setCommentText("");
    } catch {
      // ignore
    }
  };

  return (
    <div className="_feed_inner_comment_area _padd_t16">
      <div className="_feed_inner_comment_write _padd_r24 _padd_l24 _mar_b16">
        <textarea
          className="_feed_inner_comment_write_input"
          placeholder="Write a comment..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submitComment();
            }
          }}
        />
        <button className="_feed_inner_comment_write_btn" onClick={submitComment}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill="currentColor"
            viewBox="0 0 16 16"
          >
            <path d="M15.854.146a.5.5 0 01.11.54l-5.819 14.547a.75.75 0 01-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 01.124-1.33L15.314.037a.5.5 0 01.54.11z" />
          </svg>
        </button>
      </div>
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} postId={postId} />
      ))}
    </div>
  );
}
