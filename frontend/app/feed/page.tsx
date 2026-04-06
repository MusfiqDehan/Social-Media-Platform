"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { apiFetch, resolveMediaUrl } from "@/lib/api";
import type { Post, PaginatedResponse } from "@/lib/types";
import Navbar from "@/components/feed/Navbar";
import LeftSidebar from "@/components/feed/LeftSidebar";
import RightSidebar from "@/components/feed/RightSidebar";
import CreatePost from "@/components/feed/CreatePost";
import PostCard from "@/components/feed/PostCard";

export default function FeedPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const fullName = `${user?.first_name || ""} ${user?.last_name || ""}`.trim() || "User";
  const userAvatar = resolveMediaUrl(user?.avatar) || "/images/card_ppl1.png";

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

  useEffect(() => {
    const storedTheme = localStorage.getItem("feed_theme");
    if (storedTheme === "dark") {
      setDarkMode(true);
    }
  }, []);

  const handleThemeToggle = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem("feed_theme", next ? "dark" : "light");
      return next;
    });
  };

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
    <div className={`_layout _layout_main_wrapper ${darkMode ? "_dark_wrapper" : ""}`}>
      <div className="_layout_mode_swithing_btn">
        <button
          type="button"
          className="_layout_swithing_btn_link"
          onClick={handleThemeToggle}
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          <div className="_layout_swithing_btn">
            <div className="_layout_swithing_btn_round"></div>
          </div>
          <div className="_layout_change_btn_ic1">
            <svg xmlns="http://www.w3.org/2000/svg" width="11" height="16" fill="none" viewBox="0 0 11 16">
              <path fill="#fff" d="M2.727 14.977l.04-.498-.04.498zm-1.72-.49l.489-.11-.489.11zM3.232 1.212L3.514.8l-.282.413zM9.792 8a6.5 6.5 0 00-6.5-6.5v-1a7.5 7.5 0 017.5 7.5h-1zm-6.5 6.5a6.5 6.5 0 006.5-6.5h1a7.5 7.5 0 01-7.5 7.5v-1zm-.525-.02c.173.013.348.02.525.02v1c-.204 0-.405-.008-.605-.024l.08-.997zm-.261-1.83A6.498 6.498 0 005.792 7h1a7.498 7.498 0 01-3.791 6.52l-.495-.87zM5.792 7a6.493 6.493 0 00-2.841-5.374L3.514.8A7.493 7.493 0 016.792 7h-1zm-3.105 8.476c-.528-.042-.985-.077-1.314-.155-.316-.075-.746-.242-.854-.726l.977-.217c-.028-.124-.145-.09.106-.03.237.056.6.086 1.165.131l-.08.997zm.314-1.956c-.622.354-1.045.596-1.31.792a.967.967 0 00-.204.185c-.01.013.027-.038.009-.12l-.977.218a.836.836 0 01.144-.666c.112-.162.27-.3.433-.42.324-.24.814-.519 1.41-.858L3 13.52zM3.292 1.5a.391.391 0 00.374-.285A.382.382 0 003.514.8l-.563.826A.618.618 0 012.702.95a.609.609 0 01.59-.45v1z"/>
            </svg>
          </div>
          <div className="_layout_change_btn_ic2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="4.389" stroke="#fff" transform="rotate(-90 12 12)"/>
              <path stroke="#fff" strokeLinecap="round" d="M3.444 12H1M23 12h-2.444M5.95 5.95L4.222 4.22M19.778 19.779L18.05 18.05M12 3.444V1M12 23v-2.445M18.05 5.95l1.728-1.729M4.222 19.779L5.95 18.05"/>
            </svg>
          </div>
        </button>
      </div>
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
                <div className="_layout_middle_wrap">
                  <div className="_layout_middle_inner">
                  {/* Desktop Stories */}
                  <div className="_feed_inner_ppl_card _mar_b16">
                    <div className="_feed_inner_story_arrow">
                      <button type="button" className="_feed_inner_story_arrow_btn">
                        <svg xmlns="http://www.w3.org/2000/svg" width="9" height="8" fill="none" viewBox="0 0 9 8">
                          <path fill="#fff" d="M8 4l.366-.341.318.341-.318.341L8 4zm-7 .5a.5.5 0 010-1v1zM5.566.659l2.8 3-.732.682-2.8-3L5.566.66zm2.8 3.682l-2.8 3-.732-.682 2.8-3 .732.682zM8 4.5H1v-1h7v1z" />
                        </svg>
                      </button>
                    </div>
                    <div className="row">
                      <div className="col-xl-3 col-lg-3 col-md-4 col-sm-4 col">
                        <div className="_feed_inner_profile_story _b_radious6">
                          <div className="_feed_inner_profile_story_image">
                            <img src={userAvatar} alt="Image" className="_profile_story_img" />
                            <div className="_feed_inner_story_txt">
                              <div className="_feed_inner_story_btn">
                                <button className="_feed_inner_story_btn_link">
                                  <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="none" viewBox="0 0 10 10">
                                    <path stroke="#fff" strokeLinecap="round" d="M.5 4.884h9M4.884 9.5v-9" />
                                  </svg>
                                </button>
                              </div>
                              <p className="_feed_inner_story_para">Your Story</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-xl-3 col-lg-3 col-md-4 col-sm-4 col">
                        <div className="_feed_inner_public_story _b_radious6">
                          <div className="_feed_inner_public_story_image">
                            <img src="/images/card_ppl2.png" alt="Image" className="_public_story_img" />
                            <div className="_feed_inner_pulic_story_txt">
                              <p className="_feed_inner_pulic_story_para">{fullName}</p>
                            </div>
                            <div className="_feed_inner_public_mini">
                              <img src="/images/mini_pic.png" alt="Image" className="_public_mini_img" />
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-xl-3 col-lg-3 col-md-4 col-sm-4 _custom_mobile_none">
                        <div className="_feed_inner_public_story _b_radious6">
                          <div className="_feed_inner_public_story_image">
                            <img src="/images/card_ppl3.png" alt="Image" className="_public_story_img" />
                            <div className="_feed_inner_pulic_story_txt">
                              <p className="_feed_inner_pulic_story_para">Ryan Roslansky</p>
                            </div>
                            <div className="_feed_inner_public_mini">
                              <img src="/images/mini_pic.png" alt="Image" className="_public_mini_img" />
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-xl-3 col-lg-3 col-md-4 col-sm-4 _custom_none">
                        <div className="_feed_inner_public_story _b_radious6">
                          <div className="_feed_inner_public_story_image">
                            <img src="/images/card_ppl4.png" alt="Image" className="_public_story_img" />
                            <div className="_feed_inner_pulic_story_txt">
                              <p className="_feed_inner_pulic_story_para">Ryan Roslansky</p>
                            </div>
                            <div className="_feed_inner_public_mini">
                              <img src="/images/mini_pic.png" alt="Image" className="_public_mini_img" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Desktop Stories End */}

                  {/* Mobile Stories */}
                  <div className="_feed_inner_ppl_card_mobile _mar_b16">
                    <div className="_feed_inner_ppl_card_area">
                      <ul className="_feed_inner_ppl_card_area_list">
                        <li className="_feed_inner_ppl_card_area_item">
                          <a href="#0" className="_feed_inner_ppl_card_area_link">
                            <div className="_feed_inner_ppl_card_area_story">
                              <img src={userAvatar} alt="Image" className="_card_story_img" />
                              <div className="_feed_inner_ppl_btn">
                                <button className="_feed_inner_ppl_btn_link" type="button">
                                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 12 12">
                                    <path stroke="#fff" strokeLinecap="round" strokeLinejoin="round" d="M6 2.5v7M2.5 6h7"/>
                                  </svg>
                                </button>
                              </div>
                            </div>
                            <p className="_feed_inner_ppl_card_area_link_txt">Your Story</p>
                          </a>
                        </li>
                        <li className="_feed_inner_ppl_card_area_item">
                          <a href="#0" className="_feed_inner_ppl_card_area_link">
                            <div className="_feed_inner_ppl_card_area_story_active">
                              <img src="/images/mobile_story_img1.png" alt="Image" className="_card_story_img1" />
                            </div>
                            <p className="_feed_inner_ppl_card_area_txt">Ryan...</p>
                          </a>
                        </li>
                        <li className="_feed_inner_ppl_card_area_item">
                          <a href="#0" className="_feed_inner_ppl_card_area_link">
                            <div className="_feed_inner_ppl_card_area_story_inactive">
                              <img src="/images/mobile_story_img2.png" alt="Image" className="_card_story_img1" />
                            </div>
                            <p className="_feed_inner_ppl_card_area_txt">Ryan...</p>
                          </a>
                        </li>
                        <li className="_feed_inner_ppl_card_area_item">
                          <a href="#0" className="_feed_inner_ppl_card_area_link">
                            <div className="_feed_inner_ppl_card_area_story_active">
                              <img src="/images/mobile_story_img1.png" alt="Image" className="_card_story_img1" />
                            </div>
                            <p className="_feed_inner_ppl_card_area_txt">Ryan...</p>
                          </a>
                        </li>
                        <li className="_feed_inner_ppl_card_area_item">
                          <a href="#0" className="_feed_inner_ppl_card_area_link">
                            <div className="_feed_inner_ppl_card_area_story_inactive">
                              <img src="/images/mobile_story_img2.png" alt="Image" className="_card_story_img1" />
                            </div>
                            <p className="_feed_inner_ppl_card_area_txt">Ryan...</p>
                          </a>
                        </li>
                        <li className="_feed_inner_ppl_card_area_item">
                          <a href="#0" className="_feed_inner_ppl_card_area_link">
                            <div className="_feed_inner_ppl_card_area_story_active">
                              <img src="/images/mobile_story_img1.png" alt="Image" className="_card_story_img1" />
                            </div>
                            <p className="_feed_inner_ppl_card_area_txt">Ryan...</p>
                          </a>
                        </li>
                      </ul>
                    </div>
                  </div>
                  {/* Mobile Stories End */}

                  {/* Create Post */}
                  <CreatePost onPostCreated={handlePostCreated} currentUserAvatar={user?.avatar} />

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
