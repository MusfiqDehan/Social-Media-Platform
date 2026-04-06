"use client";

import { useState } from "react";
import { apiFetch, resolveMediaUrl } from "@/lib/api";
import type { Post, Comment, PaginatedResponse, LikeUser } from "@/lib/types";
import CommentSection from "./CommentSection";

interface PostCardProps {
  post: Post;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} minute${min > 1 ? "s" : ""} ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} hour${hr > 1 ? "s" : ""} ago`;
  const d = Math.floor(hr / 24);
  return `${d} day${d > 1 ? "s" : ""} ago`;
}

export default function PostCard({ post }: PostCardProps) {
  const [liked, setLiked] = useState(post.is_liked);
  const [likeCount, setLikeCount] = useState(post.like_count);
  const [commentCount, setCommentCount] = useState(post.comment_count);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [showLikers, setShowLikers] = useState(false);
  const [likers, setLikers] = useState<LikeUser[]>([]);
  const [likersLoaded, setLikersLoaded] = useState(false);

  const toggleLike = async () => {
    try {
      const res = await apiFetch<{ liked: boolean }>(
        "/interactions/likes/",
        {
          method: "POST",
          body: JSON.stringify({
            content_type: "posts.post",
            object_id: post.id,
          }),
        }
      );
      setLiked(res.liked);
      setLikeCount((c) => (res.liked ? c + 1 : c - 1));
      setLikersLoaded(false);
    } catch {
      // ignore
    }
  };

  const toggleLikers = async () => {
    if (!likersLoaded) {
      try {
        const res = await apiFetch<LikeUser[]>(
          `/interactions/likes/list/?content_type=posts.post&object_id=${post.id}`
        );
        setLikers(res);
        setLikersLoaded(true);
      } catch {
        // ignore
      }
    }
    setShowLikers((prev) => !prev);
  };

  const loadComments = async () => {
    if (!commentsLoaded) {
      try {
        const res = await apiFetch<PaginatedResponse<Comment>>(
          `/interactions/comments/?post_id=${post.id}`
        );
        setComments(res.results);
        setCommentsLoaded(true);
      } catch {
        // ignore
      }
    }
    setShowComments(!showComments);
  };

  const handleCommentAdded = (comment: Comment) => {
    setComments((prev) => [comment, ...prev]);
    setCommentCount((c) => c + 1);
  };

  return (
    <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
      <div className="_feed_inner_timeline_content _padd_r24 _padd_l24">
        <div className="_feed_inner_timeline_post_top">
          <div className="_feed_inner_timeline_post_box">
            <div className="_feed_inner_timeline_post_box_image">
              <img
                src={resolveMediaUrl(post.author_avatar) || "/images/post_img.png"}
                alt=""
                className="_post_img"
              />
            </div>
            <div className="_feed_inner_timeline_post_box_txt">
              <h4 className="_feed_inner_timeline_post_box_title">
                {post.author_name}
              </h4>
              <p className="_feed_inner_timeline_post_box_para">
                {timeAgo(post.created_at)} .{" "}
                <a href="#0">
                  {post.visibility === "public" ? "Public" : "Private"}
                </a>
              </p>
            </div>
          </div>
        </div>
        <h4 className="_feed_inner_timeline_post_title">{post.content}</h4>
        {post.image && (
          <div className="_feed_inner_timeline_image">
            <img src={resolveMediaUrl(post.image) || post.image} alt="" className="_time_img" />
          </div>
        )}
      </div>
      <div className="_feed_inner_timeline_total_reacts _padd_r24 _padd_l24 _mar_b26">
        <div className="_feed_inner_timeline_total_reacts_image" onClick={toggleLikers}>
          <img src="/images/react_img1.png" alt="" className="_react_img1" />
          <img src="/images/react_img2.png" alt="" className="_react_img" />
          <img src="/images/react_img3.png" alt="" className="_react_img _rect_img_mbl_none" />
          <img src="/images/react_img4.png" alt="" className="_react_img _rect_img_mbl_none" />
          <img src="/images/react_img5.png" alt="" className="_react_img _rect_img_mbl_none" />
          <p className="_feed_inner_timeline_total_reacts_para">{likeCount > 99 ? "99+" : `${likeCount}`}</p>
        </div>
        <div className="_feed_inner_timeline_total_reacts_txt">
          <p className="_feed_inner_timeline_total_reacts_para1">
            <a href="#0" onClick={(e) => { e.preventDefault(); loadComments(); }}>
              <span>{commentCount}</span> Comment
            </a>
          </p>
        </div>
      </div>
      {showLikers && (
        <div className="_padd_l24 _padd_r24 _mar_b16">
          <div className="_feed_inner_comment_box">
            <div style={{ padding: "12px" }}>
              <div className="_feed_right_inner_area_card_content _mar_b24">
                <h4 className="_feed_right_inner_area_card_content_title _title5">
                  Liked By
                </h4>
              </div>
              {likers.length === 0 ? (
                <div className="_feed_right_inner_area_card_ppl" style={{ marginBottom: 0 }}>
                  <div className="_feed_right_inner_area_card_ppl_box">
                    <div className="_feed_right_inner_area_card_ppl_image">
                      <img src="/images/comment_img.png" alt="" className="_box_ppl_img" />
                    </div>
                    <div className="_feed_right_inner_area_card_ppl_txt">
                      <h4 className="_feed_right_inner_area_card_ppl_title">No likes yet</h4>
                      <p className="_feed_right_inner_area_card_ppl_para">Be the first to like this post</p>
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
                          <p className="_feed_right_inner_area_card_ppl_para">Liked this post</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <div className="_feed_inner_timeline_reaction">
        <button
          className={`_feed_inner_timeline_reaction_emoji _feed_reaction ${liked ? "_feed_reaction_active" : ""}`}
          onClick={toggleLike}
        >
          <span className="_feed_inner_timeline_reaction_link">
            <span>
              <span aria-hidden="true" style={{ fontSize: "18px", lineHeight: 1 }}>
                👍
              </span>{" "}
              {liked ? "Liked" : "Like"}
            </span>
          </span>
        </button>
        <button
          className="_feed_inner_timeline_reaction_comment _feed_reaction"
          onClick={loadComments}
        >
          <span className="_feed_inner_timeline_reaction_link">
            <span>
              <svg
                className="_reaction_svg"
                xmlns="http://www.w3.org/2000/svg"
                width="21"
                height="21"
                fill="none"
                viewBox="0 0 21 21"
              >
                <path
                  stroke="#000"
                  d="M1 10.5c0-.464 0-.696.009-.893A9 9 0 019.607 1.01C9.804 1 10.036 1 10.5 1v0c.464 0 .696 0 .893.009a9 9 0 018.598 8.598c.009.197.009.429.009.893v6.046c0 1.36 0 2.041-.317 2.535a2 2 0 01-.602.602c-.494.317-1.174.317-2.535.317H10.5c-.464 0-.696 0-.893-.009a9 9 0 01-8.598-8.598C1 11.196 1 10.964 1 10.5v0z"
                />
                <path
                  stroke="#000"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.938 9.313h7.125M10.5 14.063h3.563"
                />
              </svg>{" "}
              Comment
            </span>
          </span>
        </button>
        <button className="_feed_inner_timeline_reaction_share _feed_reaction">
          <span className="_feed_inner_timeline_reaction_link">
            <span>
              <svg
                className="_reaction_svg"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="21"
                fill="none"
                viewBox="0 0 24 21"
              >
                <path
                  stroke="#000"
                  strokeLinejoin="round"
                  d="M23 10.5L12.917 1v5.429C3.267 6.429 1 13.258 1 20c2.785-3.52 5.248-5.429 11.917-5.429V20L23 10.5z"
                />
              </svg>{" "}
              Share
            </span>
          </span>
        </button>
      </div>
      {showComments && (
        <CommentSection
          postId={post.id}
          comments={comments}
          onCommentAdded={handleCommentAdded}
        />
      )}
    </div>
  );
}
