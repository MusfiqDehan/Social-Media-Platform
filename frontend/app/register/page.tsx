"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import {
  getEmailValidationError,
  getPasswordConfirmValidationError,
  getPasswordValidationError,
} from "@/lib/validation";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [agree, setAgree] = useState(true);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordConfirmError, setPasswordConfirmError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const validateEmail = (value: string) => {
    const nextError = getEmailValidationError(value);
    setEmailError(nextError);
    return !nextError;
  };

  const validatePassword = (value: string) => {
    const nextError = getPasswordValidationError(value);
    setPasswordError(nextError);
    return !nextError;
  };

  const validatePasswordConfirm = (nextPassword: string, nextPasswordConfirm: string) => {
    const nextError = getPasswordConfirmValidationError(nextPassword, nextPasswordConfirm);
    setPasswordConfirmError(nextError);
    return !nextError;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();

    const isEmailValid = validateEmail(trimmedEmail);
    const isPasswordValid = validatePassword(password);
    const isPasswordConfirmValid = validatePasswordConfirm(password, passwordConfirm);

    if (!isEmailValid || !isPasswordValid || !isPasswordConfirmValid) {
      return;
    }

    if (!agree) {
      setError("You must agree to terms & conditions");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await register({
        email: trimmedEmail,
        first_name: firstName,
        last_name: lastName,
        password,
        password_confirm: passwordConfirm,
      });
      router.push("/feed");
    } catch (err: unknown) {
      const apiErr = err as {
        data?: { error?: { message?: string; details?: Record<string, string[]> } };
      };
      const details = apiErr?.data?.error?.details;
      if (details) {
        const first = Object.values(details)[0];
        setError(first?.[0] || apiErr?.data?.error?.message || "Registration failed");
      } else {
        setError(apiErr?.data?.error?.message || "Registration failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="_social_registration_wrapper _layout_main_wrapper">
      <div className="_shape_one">
        <img src="/images/shape1.svg" alt="" className="_shape_img" />
        <img src="/images/dark_shape.svg" alt="" className="_dark_shape" />
      </div>
      <div className="_shape_two">
        <img src="/images/shape2.svg" alt="" className="_shape_img" />
        <img
          src="/images/dark_shape1.svg"
          alt=""
          className="_dark_shape _dark_shape_opacity"
        />
      </div>
      <div className="_shape_three">
        <img src="/images/shape3.svg" alt="" className="_shape_img" />
        <img
          src="/images/dark_shape2.svg"
          alt=""
          className="_dark_shape _dark_shape_opacity"
        />
      </div>
      <div className="_social_registration_wrap">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-xl-8 col-lg-8 col-md-12 col-sm-12">
              <div className="_social_registration_right">
                <div className="_social_registration_right_image">
                  <img src="/images/registration.png" alt="Image" />
                </div>
                <div className="_social_registration_right_image_dark">
                  <img src="/images/registration1.png" alt="Image" />
                </div>
              </div>
            </div>
            <div className="col-xl-4 col-lg-4 col-md-12 col-sm-12">
              <div className="_social_registration_content">
                <div className="_social_registration_right_logo _mar_b28">
                  <img
                    src="/images/logo.svg"
                    alt="Image"
                    className="_right_logo"
                  />
                </div>
                <p className="_social_registration_content_para _mar_b8">
                  Get Started Now
                </p>
                <h4 className="_social_registration_content_title _titl4 _mar_b50">
                  Registration
                </h4>
                <button
                  type="button"
                  className="_social_registration_content_btn _mar_b40"
                >
                  <img
                    src="/images/google.svg"
                    alt="Image"
                    className="_google_img"
                  />{" "}
                  <span>Register with google</span>
                </button>
                <div className="_social_registration_content_bottom_txt _mar_b40">
                  <span>Or</span>
                </div>
                {error && (
                  <div className="alert alert-danger py-2 mb-3" role="alert">
                    {error}
                  </div>
                )}
                <form
                  className="_social_registration_form"
                  onSubmit={handleSubmit}
                >
                  <div className="row">
                    <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                      <div className="_social_registration_form_input _mar_b14">
                        <label className="_social_registration_label _mar_b8">
                          First Name
                        </label>
                        <input
                          type="text"
                          className="form-control _social_registration_input"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                      <div className="_social_registration_form_input _mar_b14">
                        <label className="_social_registration_label _mar_b8">
                          Last Name
                        </label>
                        <input
                          type="text"
                          className="form-control _social_registration_input"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                      <div className="_social_registration_form_input _mar_b14">
                        <label className="_social_registration_label _mar_b8">
                          Email
                        </label>
                        <input
                          type="email"
                          className={`form-control _social_registration_input ${emailError ? "is-invalid" : ""}`}
                          value={email}
                          onChange={(e) => {
                            const nextEmail = e.target.value;
                            setEmail(nextEmail);
                            if (emailError) {
                              validateEmail(nextEmail);
                            }
                          }}
                          onBlur={(e) => validateEmail(e.target.value)}
                          required
                          aria-invalid={emailError ? "true" : "false"}
                        />
                        {emailError && (
                          <div className="invalid-feedback d-block">{emailError}</div>
                        )}
                      </div>
                    </div>
                    <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                      <div className="_social_registration_form_input _mar_b14">
                        <label className="_social_registration_label _mar_b8">
                          Password
                        </label>
                        <input
                          type="password"
                          className={`form-control _social_registration_input ${passwordError ? "is-invalid" : ""}`}
                          value={password}
                          onChange={(e) => {
                            const nextPassword = e.target.value;
                            setPassword(nextPassword);
                            if (passwordError) {
                              validatePassword(nextPassword);
                            }
                            if (passwordConfirm || passwordConfirmError) {
                              validatePasswordConfirm(nextPassword, passwordConfirm);
                            }
                          }}
                          onBlur={(e) => validatePassword(e.target.value)}
                          required
                          aria-invalid={passwordError ? "true" : "false"}
                        />
                        {passwordError && (
                          <div className="invalid-feedback d-block">{passwordError}</div>
                        )}
                      </div>
                    </div>
                    <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                      <div className="_social_registration_form_input _mar_b14">
                        <label className="_social_registration_label _mar_b8">
                          Repeat Password
                        </label>
                        <input
                          type="password"
                          className={`form-control _social_registration_input ${passwordConfirmError ? "is-invalid" : ""}`}
                          value={passwordConfirm}
                          onChange={(e) => {
                            const nextPasswordConfirm = e.target.value;
                            setPasswordConfirm(nextPasswordConfirm);
                            if (passwordConfirmError) {
                              validatePasswordConfirm(password, nextPasswordConfirm);
                            }
                          }}
                          onBlur={(e) => validatePasswordConfirm(password, e.target.value)}
                          required
                          aria-invalid={passwordConfirmError ? "true" : "false"}
                        />
                        {passwordConfirmError && (
                          <div className="invalid-feedback d-block">{passwordConfirmError}</div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-lg-12 col-xl-12 col-md-12 col-sm-12">
                      <div className="form-check _social_registration_form_check">
                        <input
                          className="form-check-input _social_registration_form_check_input"
                          type="checkbox"
                          id="agreeTerms"
                          checked={agree}
                          onChange={(e) => setAgree(e.target.checked)}
                        />
                        <label
                          className="form-check-label _social_registration_form_check_label"
                          htmlFor="agreeTerms"
                        >
                          I agree to terms &amp; conditions
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-lg-12 col-md-12 col-xl-12 col-sm-12">
                      <div className="_social_registration_form_btn _mar_t40 _mar_b60">
                        <button
                          type="submit"
                          className="_social_registration_form_btn_link _btn1"
                          disabled={loading}
                          style={{ whiteSpace: "nowrap" }}
                        >
                          {loading ? "Registering..." : "Register now"}
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
                <div className="row">
                  <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12">
                    <div className="_social_registration_bottom_txt">
                      <p className="_social_registration_bottom_txt_para">
                        Already have an account?{" "}
                        <Link href="/login">Login here</Link>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
