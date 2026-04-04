"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { apiFetch } from "@/lib/api";
import type { Post, PaginatedResponse } from "@/lib/types";
import Navbar from "@/components/feed/Navbar";
import LeftSidebar from "@/components/feed/LeftSidebar";
import RightSidebar from "@/components/feed/RightSidebar";
import CreatePost from "@/components/feed/CreatePost";
import PostCard from "@/components/feed/PostCard";

export default function FeedPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const fetchPosts = useCallback(async (cursor?: string) => {
    try {
      const url = cursor ? `/posts/?cursor=${cursor}` : "/posts/";
      const res = await apiFetch<PaginatedResponse<Post>>(url);
      setPosts((prev) => (cursor ? [...prev, ...res.results] : res.results));
      setNextCursor(res.next ? new URL(res.next).searchParams.get("cursor") : null);
    } catch {
      // ignore
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      fetchPosts();
    }
  }, [user, loading, router, fetchPosts]);

  const handlePostCreated = (post: Post) => {
    setPosts((prev) => [post, ...prev]);
  };

  if (loading) {
    return (
      <div className="_layout _layout_main_wrapper">
        <div className="_main_layout">
          <div className="container _custom_container">
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "100vh" }}>
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="_layout _layout_main_wrapper">
      <div className="_main_layout">
        <Navbar />
        {/* Main Layout Structure */}
        <div className="container _custom_container">
          <div className="_layout_inner_wrap">
            <div className="row">
              {/* Left Sidebar */}
              <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
                <LeftSidebar />
              </div>
              {/* Middle Content */}
              <div className="col-xl-6 col-lg-6 col-md-12 col-sm-12">
                <div className="_feed_middle_content_wrap">
                  {/* Stories Section */}
                  <div className="_feed_inner_storys_area _padd_t24 _padd_b24 _padd_r24 _padd_l24 _b_radious6 _mar_b16">
                    <div className="_feed_inner_storys_area_top _mar_b16">
                      <h4 className="_feed_inner_storys_title _title5">Stories</h4>
                      <a href="#0" className="_feed_inner_storys_see_all">
                        See All
                      </a>
                    </div>
                    <div className="_feed_inner_storys_area_bottom">
                      <div className="row">
                        <div className="col-xl-3 col-lg-3 col-md-3 col-sm-3">
                          <div className="_feed_stories_item _b_radious6">
                            <div className="_feed_stories_img">
                              <img
                                src="/images/story-1.png"
                                alt=""
                                className="_story_img"
                              />
                            </div>
                            <div className="_feed_stories_txt">
                              <div className="_feed_stories_icon">
                                <img
                                  src="/images/proile-image.png"
                                  alt=""
                                  className="_stories_icon_img"
                                />
                              </div>
                              <h4 className="_feed_stories_title">
                                William Jeffer
                              </h4>
                            </div>
                          </div>
                        </div>
                        <div className="col-xl-3 col-lg-3 col-md-3 col-sm-3">
                          <div className="_feed_stories_item _b_radious6">
                            <div className="_feed_stories_img">
                              <img
                                src="/images/story-2.png"
                                alt=""
                                className="_story_img"
                              />
                            </div>
                            <div className="_feed_stories_txt">
                              <div className="_feed_stories_icon">
                                <img
                                  src="/images/stories-2.png"
                                  alt=""
                                  className="_stories_icon_img"
                                />
                              </div>
                              <h4 className="_feed_stories_title">
                                George Jeffer
                              </h4>
                            </div>
                          </div>
                        </div>
                        <div className="col-xl-3 col-lg-3 col-md-3 col-sm-3">
                          <div className="_feed_stories_item _b_radious6">
                            <div className="_feed_stories_img">
                              <img
                                src="/images/story-3.png"
                                alt=""
                                className="_story_img"
                              />
                            </div>
                            <div className="_feed_stories_txt">
                              <div className="_feed_stories_icon">
                                <img
                                  src="/images/stories-3.png"
                                  alt=""
                                  className="_stories_icon_img"
                                />
                              </div>
                              <h4 className="_feed_stories_title">
                                Anna Jeffer
                              </h4>
                            </div>
                          </div>
                        </div>
                        <div className="col-xl-3 col-lg-3 col-md-3 col-sm-3">
                          <div className="_feed_stories_item _b_radious6">
                            <div className="_feed_stories_img">
                              <img
                                src="/images/story-4.png"
                                alt=""
                                className="_story_img"
                              />
                            </div>
                            <div className="_feed_stories_txt">
                              <div className="_feed_stories_icon">
                                <img
                                  src="/images/stories-4.png"
                                  alt=""
                                  className="_stories_icon_img"
                                />
                              </div>
                              <h4 className="_feed_stories_title">
                                Albart Jeffer
                              </h4>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mobile Stories */}
                  <div className="_feed_inner_mobile_storys_area _padd_t16 _padd_b16 _padd_r16 _padd_l16 _b_radious6 _mar_b16">
                    <div className="_feed_inner_storys_area_top _mar_b16">
                      <h4 className="_feed_inner_storys_title _title5">Stories</h4>
                      <a href="#0" className="_feed_inner_storys_see_all">
                        See All
                      </a>
                    </div>
                    <div className="_feed_inner_storys_area_bottom">
                      <ul className="_feed_inner_mobile_storys_list">
                        <li className="_feed_inner_mobile_storys_item">
                          <div className="_feed_stories_item _b_radious6">
                            <div className="_feed_stories_img">
                              <img
                                src="/images/story-1.png"
                                alt=""
                                className="_story_img"
                              />
                            </div>
                            <div className="_feed_stories_txt">
                              <div className="_feed_stories_icon">
                                <img
                                  src="/images/proile-image.png"
                                  alt=""
                                  className="_stories_icon_img"
                                />
                              </div>
                              <h4 className="_feed_stories_title">
                                William Jeffer
                              </h4>
                            </div>
                          </div>
                        </li>
                        <li className="_feed_inner_mobile_storys_item">
                          <div className="_feed_stories_item _b_radious6">
                            <div className="_feed_stories_img">
                              <img
                                src="/images/story-2.png"
                                alt=""
                                className="_story_img"
                              />
                            </div>
                            <div className="_feed_stories_txt">
                              <div className="_feed_stories_icon">
                                <img
                                  src="/images/stories-2.png"
                                  alt=""
                                  className="_stories_icon_img"
                                />
                              </div>
                              <h4 className="_feed_stories_title">
                                George Jeffer
                              </h4>
                            </div>
                          </div>
                        </li>
                        <li className="_feed_inner_mobile_storys_item">
                          <div className="_feed_stories_item _b_radious6">
                            <div className="_feed_stories_img">
                              <img
                                src="/images/story-3.png"
                                alt=""
                                className="_story_img"
                              />
                            </div>
                            <div className="_feed_stories_txt">
                              <div className="_feed_stories_icon">
                                <img
                                  src="/images/stories-3.png"
                                  alt=""
                                  className="_stories_icon_img"
                                />
                              </div>
                              <h4 className="_feed_stories_title">
                                Anna Jeffer
                              </h4>
                            </div>
                          </div>
                        </li>
                        <li className="_feed_inner_mobile_storys_item">
                          <div className="_feed_stories_item _b_radious6">
                            <div className="_feed_stories_img">
                              <img
                                src="/images/story-4.png"
                                alt=""
                                className="_story_img"
                              />
                            </div>
                            <div className="_feed_stories_txt">
                              <div className="_feed_stories_icon">
                                <img
                                  src="/images/stories-4.png"
                                  alt=""
                                  className="_stories_icon_img"
                                />
                              </div>
                              <h4 className="_feed_stories_title">
                                Albart Jeffer
                              </h4>
                            </div>
                          </div>
                        </li>
                        <li className="_feed_inner_mobile_storys_item">
                          <div className="_feed_stories_item _b_radious6">
                            <div className="_feed_stories_img">
                              <img
                                src="/images/story-1.png"
                                alt=""
                                className="_story_img"
                              />
                            </div>
                            <div className="_feed_stories_txt">
                              <div className="_feed_stories_icon">
                                <img
                                  src="/images/proile-image.png"
                                  alt=""
                                  className="_stories_icon_img"
                                />
                              </div>
                              <h4 className="_feed_stories_title">
                                William Jeffer
                              </h4>
                            </div>
                          </div>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Create Post */}
                  <CreatePost onPostCreated={handlePostCreated} />

                  {/* Timeline Posts */}
                  <div className="_feed_inner_timeline_area">
                    {loadingPosts ? (
                      <div className="d-flex justify-content-center _padd_t24 _padd_b24">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                      </div>
                    ) : posts.length === 0 ? (
                      <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
                        <div className="_feed_inner_timeline_content _padd_r24 _padd_l24">
                          <p style={{ textAlign: "center", color: "#666" }}>
                            No posts yet. Create the first post!
                          </p>
                        </div>
                      </div>
                    ) : (
                      posts.map((post) => (
                        <PostCard key={post.id} post={post} />
                      ))
                    )}
                    {nextCursor && (
                      <div className="d-flex justify-content-center _mar_b16">
                        <button
                          className="btn btn-outline-primary"
                          onClick={() => fetchPosts(nextCursor)}
                        >
                          Load More
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {/* Right Sidebar */}
              <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
                <RightSidebar />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
