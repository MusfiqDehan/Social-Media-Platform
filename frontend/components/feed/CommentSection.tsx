"use client";

import { useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import { resolveMediaUrl } from "@/lib/api";
import type { Comment, LikeUser, PaginatedResponse, Reply } from "@/lib/types";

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

function ReplyItem({ reply }: { reply: Reply }) {
  const [liked, setLiked] = useState(reply.is_liked);
  const [likeCount, setLikeCount] = useState(reply.like_count);
  const [likers, setLikers] = useState<LikeUser[]>([]);
  const [showLikers, setShowLikers] = useState(false);
  const [likersLoaded, setLikersLoaded] = useState(false);

  const toggleLike = async () => {
    try {
      const res = await apiFetch<{ liked: boolean }>("/interactions/likes/", {
        method: "POST",
        body: JSON.stringify({
          content_type: "interactions.reply",
          object_id: reply.id,
        }),
      });
      setLiked(res.liked);
      setLikeCount((prev) => (res.liked ? prev + 1 : Math.max(0, prev - 1)));
      setLikersLoaded(false);
    } catch {
      // ignore
    }
  };

  const toggleLikers = async () => {
    if (!likersLoaded) {
      try {
        const res = await apiFetch<LikeUser[]>(
          `/interactions/likes/list/?content_type=interactions.reply&object_id=${reply.id}`
        );
        setLikers(res);
        setLikersLoaded(true);
      } catch {
        // ignore
      }
    }
    setShowLikers((prev) => !prev);
  };

  return (
    <div className="_comment_main" style={{ marginTop: "12px", marginLeft: "16px" }}>
      <div className="_comment_image">
        <img src={resolveMediaUrl(reply.author_avatar) || "/images/txt_img.png"} alt="" className="_comment_img1" />
      </div>
      <div className="_comment_area">
        <div className="_comment_details" style={{ marginBottom: "10px", maxWidth: "100%" }}>
          <div className="_comment_details_top">
            <div className="_comment_name">
              <h4 className="_comment_name_title">{reply.author_name}</h4>
            </div>
          </div>
          <div className="_comment_status">
            <p className="_comment_status_text">
              <span>{reply.content}</span>
            </p>
          </div>
          <div className="_total_reactions" onClick={toggleLikers}>
            <div className="_total_react">
              <span className="_reaction_like">👍</span>
            </div>
            <span className="_total">{likeCount}</span>
          </div>
          <div className="_comment_reply">
            <div className="_comment_reply_num" style={{ position: "static", marginTop: "8px" }}>
              <ul className="_comment_reply_list">
                <li>
                  <span onClick={toggleLike}>{liked ? "Unlike" : "Like"}</span>
                </li>
                <li>
                  <span className="_time_link">{timeAgo(reply.created_at)}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
        {showLikers && (
          <div className="_feed_inner_comment_box" style={{ marginTop: "8px" }}>
            <div style={{ padding: "10px" }}>
              {likers.length === 0 ? (
                <div className="_feed_right_inner_area_card_ppl" style={{ marginBottom: 0 }}>
                  <div className="_feed_right_inner_area_card_ppl_box">
                    <div className="_feed_right_inner_area_card_ppl_image">
                      <img src="/images/comment_img.png" alt="" className="_box_ppl_img" />
                    </div>
                    <div className="_feed_right_inner_area_card_ppl_txt">
                      <h4 className="_feed_right_inner_area_card_ppl_title">No likes yet</h4>
                      <p className="_feed_right_inner_area_card_ppl_para">Be the first to like this reply</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  {likers.map((u) => (
                    <div key={u.id} className="_feed_right_inner_area_card_ppl" style={{ marginBottom: 8 }}>
                      <div className="_feed_right_inner_area_card_ppl_box">
                        <div className="_feed_right_inner_area_card_ppl_image">
                          <img src={resolveMediaUrl(u.avatar) || "/images/comment_img.png"} alt="" className="_box_ppl_img" />
                        </div>
                        <div className="_feed_right_inner_area_card_ppl_txt">
                          <h4 className="_feed_right_inner_area_card_ppl_title">{u.full_name}</h4>
                          <p className="_feed_right_inner_area_card_ppl_para">Liked this reply</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CommentItem({ comment }: { comment: Comment }) {
  const [liked, setLiked] = useState(comment.is_liked);
  const [likeCount, setLikeCount] = useState(comment.like_count);
  const [replies, setReplies] = useState<Reply[]>(comment.replies || []);
  const [replyCount, setReplyCount] = useState(comment.reply_count || comment.replies?.length || 0);
  const [replyText, setReplyText] = useState("");
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [loadedReplies, setLoadedReplies] = useState((comment.replies || []).length > 0);
  const [likers, setLikers] = useState<LikeUser[]>([]);
  const [showLikers, setShowLikers] = useState(false);
  const [likersLoaded, setLikersLoaded] = useState(false);

  const toggleCommentLike = async () => {
    try {
      const res = await apiFetch<{ liked: boolean }>("/interactions/likes/", {
        method: "POST",
        body: JSON.stringify({
          content_type: "interactions.comment",
          object_id: comment.id,
        }),
      });
      setLiked(res.liked);
      setLikeCount((prev) => (res.liked ? prev + 1 : Math.max(0, prev - 1)));
      setLikersLoaded(false);
    } catch {
      // ignore
    }
  };

  const toggleLikers = async () => {
    if (!likersLoaded) {
      try {
        const res = await apiFetch<LikeUser[]>(
          `/interactions/likes/list/?content_type=interactions.comment&object_id=${comment.id}`
        );
        setLikers(res);
        setLikersLoaded(true);
      } catch {
        // ignore
      }
    }
    setShowLikers((prev) => !prev);
  };

  const submitReply = async () => {
    if (!replyText.trim()) return;
    try {
      const res = await apiFetch<Reply>("/interactions/replies/", {
        method: "POST",
        body: JSON.stringify({
          comment: comment.id,
          content: replyText,
        }),
      });
      setReplies((prev) => [res, ...prev]);
      setReplyCount((prev) => prev + 1);
      setReplyText("");
      setShowReplyInput(false);
      setShowReplies(true);
    } catch {
      // ignore
    }
  };

  const loadReplies = async () => {
    if (!loadedReplies) {
      try {
        const res = await apiFetch<PaginatedResponse<Reply>>(
          `/interactions/replies/?comment_id=${comment.id}`
        );
        setReplies(res.results.slice().reverse());
        setLoadedReplies(true);
      } catch {
        // ignore
      }
    }
    setShowReplies((prev) => !prev);
  };

  return (
    <div className="_comment_main">
      <div className="_comment_image">
        <img src={resolveMediaUrl(comment.author_avatar) || "/images/txt_img.png"} alt="" className="_comment_img1" />
      </div>
      <div className="_comment_area">
        <div className="_comment_details" style={{ marginBottom: "10px", maxWidth: "100%" }}>
          <div className="_comment_details_top">
            <div className="_comment_name">
              <h4 className="_comment_name_title">{comment.author_name}</h4>
            </div>
          </div>
          <div className="_comment_status">
            <p className="_comment_status_text">
              <span>{comment.content}</span>
            </p>
          </div>
          <div className="_total_reactions" onClick={toggleLikers}>
            <div className="_total_react">
              <span className="_reaction_like">👍</span>
            </div>
            <span className="_total">{likeCount}</span>
          </div>
          <div className="_comment_reply">
            <div className="_comment_reply_num" style={{ position: "static", marginTop: "8px" }}>
              <ul className="_comment_reply_list">
                <li>
                  <span onClick={toggleCommentLike}>{liked ? "Unlike" : "Like"}</span>
                </li>
                <li>
                  <span onClick={() => setShowReplyInput((prev) => !prev)}>Reply</span>
                </li>
                <li>
                  <span onClick={loadReplies}>
                    {showReplies ? "Hide" : "View"} Replies ({replyCount})
                  </span>
                </li>
                <li>
                  <span className="_time_link">{timeAgo(comment.created_at)}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
        {showLikers && (
          <div className="_feed_inner_comment_box" style={{ marginBottom: "8px" }}>
            <div style={{ padding: "10px" }}>
              {likers.length === 0 ? (
                <div className="_feed_right_inner_area_card_ppl" style={{ marginBottom: 0 }}>
                  <div className="_feed_right_inner_area_card_ppl_box">
                    <div className="_feed_right_inner_area_card_ppl_image">
                      <img src="/images/comment_img.png" alt="" className="_box_ppl_img" />
                    </div>
                    <div className="_feed_right_inner_area_card_ppl_txt">
                      <h4 className="_feed_right_inner_area_card_ppl_title">No likes yet</h4>
                      <p className="_feed_right_inner_area_card_ppl_para">Be the first to like this comment</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  {likers.map((u) => (
                    <div key={u.id} className="_feed_right_inner_area_card_ppl" style={{ marginBottom: 8 }}>
                      <div className="_feed_right_inner_area_card_ppl_box">
                        <div className="_feed_right_inner_area_card_ppl_image">
                          <img src={resolveMediaUrl(u.avatar) || "/images/comment_img.png"} alt="" className="_box_ppl_img" />
                        </div>
                        <div className="_feed_right_inner_area_card_ppl_txt">
                          <h4 className="_feed_right_inner_area_card_ppl_title">{u.full_name}</h4>
                          <p className="_feed_right_inner_area_card_ppl_para">Liked this comment</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {showReplyInput && (
          <div className="_feed_inner_comment_box" style={{ marginBottom: "8px" }}>
            <form
              className="_feed_inner_comment_box_form"
              onSubmit={(e) => {
                e.preventDefault();
                submitReply();
              }}
            >
              <div className="_feed_inner_comment_box_content">
                <div className="_feed_inner_comment_box_content_txt">
                  <textarea
                    className="form-control _comment_textarea"
                    placeholder="Write a reply"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                </div>
              </div>
              <div className="_feed_inner_comment_box_icon">
                <button className="_feed_inner_comment_box_icon_btn" type="submit">Send</button>
              </div>
            </form>
          </div>
        )}

        {showReplies && replies.map((reply) => <ReplyItem key={reply.id} reply={reply} />)}
      </div>
    </div>
  );
}

export default function CommentSection({
  postId,
  comments,
  onCommentAdded,
}: CommentSectionProps) {
  const { user } = useAuth();
  const [commentText, setCommentText] = useState("");
  const sortedComments = useMemo(
    () => comments.slice().sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)),
    [comments]
  );

  const submitComment = async () => {
    if (!commentText.trim()) return;
    try {
      const res = await apiFetch<Comment>("/interactions/comments/", {
        method: "POST",
        body: JSON.stringify({
          post: postId,
          content: commentText,
        }),
      });
      onCommentAdded(res);
      setCommentText("");
    } catch {
      // ignore
    }
  };

  return (
    <>
      <div className="_feed_inner_timeline_cooment_area">
        <div className="_feed_inner_comment_box">
          <form
            className="_feed_inner_comment_box_form"
            onSubmit={(e) => {
              e.preventDefault();
              submitComment();
            }}
          >
            <div className="_feed_inner_comment_box_content">
              <div className="_feed_inner_comment_box_content_image">
                <img src={resolveMediaUrl(user?.avatar) || "/images/comment_img.png"} alt="" className="_comment_img" />
              </div>
              <div className="_feed_inner_comment_box_content_txt">
                <textarea
                  className="form-control _comment_textarea"
                  placeholder="Write a comment"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
              </div>
            </div>
            <div className="_feed_inner_comment_box_icon">
              <button className="_feed_inner_comment_box_icon_btn" type="submit">
                Send
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="_timline_comment_main">
        {sortedComments.length > 0 && (
          <div className="_previous_comment">
            <button type="button" className="_previous_comment_txt">
              {sortedComments.length} comment{sortedComments.length > 1 ? "s" : ""}
            </button>
          </div>
        )}
        {sortedComments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} />
        ))}
      </div>
    </>
  );
}
