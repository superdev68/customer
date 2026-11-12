import type { NextPage } from "next";
import { useSelector } from "react-redux";
import EnteringBox from "../components/entering/EnteringBox";
import { IUser, IUserInfoRootState } from "../lib/types/user";
import { getError, CustomError } from "../utilities/error";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { registerUser } from "../services/api";
import { toast } from "react-toastify";
import { useLanguage } from "../hooks/useLanguage";

const SignUp: NextPage = () => {
  const router = useRouter();
  const { t } = useLanguage();
  const [errorMessage, setErrorMessage] = useState("");
  const { redirect } = router.query;

  const userInfo = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation
  );

  useEffect(() => {
    if (userInfo) {
      router.push((redirect as string) || "/");
    }
  }, [userInfo, redirect, router]);

  async function signUpHandler(user: IUser) {
    const { name, email, password } = user;
    try {
      setErrorMessage("");
      await registerUser({
        name: name || "",
        email,
        password: password || "",
      });

      toast.success(t.signUpSuccess || "Đăng ký thành công! Vui lòng đăng nhập.");
      const nextPath = redirect ? `/login?redirect=${redirect}` : "/login";
      router.push(nextPath);
    } catch (err) {
      const errorText = getError(err as CustomError);
      setErrorMessage(errorText);
      console.error("Registration failed:", errorText);
    }
  }

  return (
    <EnteringBox
      title="signUp"
      submitHandler={signUpHandler}
      errorMessage={errorMessage}
    />
  );
};

export default SignUp;
