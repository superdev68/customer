import type { NextPage } from "next";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import jsCookie from "js-cookie";
import EnteringBox from "../components/entering/EnteringBox";
import { IUser, IUserInfoRootState } from "../lib/types/user";
import { userInfoActions } from "../store/user-slice";
import { getError, CustomError } from "../utilities/error";
import { useEffect, useState } from "react";
import { loginUser } from "../services/api";
import { toast } from "react-toastify";
import { useLanguage } from "../hooks/useLanguage";

const Login: NextPage = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { t } = useLanguage();
  const [errorMessage, setErrorMessage] = useState("");
  const { redirect } = router.query;

  const userInfo = useSelector((state: IUserInfoRootState) => {
    return state.userInfo.userInformation;
  });

  useEffect(() => {
    if (userInfo) {
      router.push((redirect as string) || "/");
    }
  }, [userInfo, router, redirect]);

  async function LoginHandler(user: IUser) {
    const { email, password } = user;
    try {
      setErrorMessage("");
      const data = await loginUser({
        email,
        password: password || "",
      });

      const formattedUser: IUser = {
        ...data,
        _id: data._id || data.id,
        id: data.id || data._id,
        name: data.name,
        email: data.email,
        role: data.role,
        isAdmin: data.isAdmin ?? (data.role === "ADMIN"),
      };

      dispatch(userInfoActions.userLogin(formattedUser));
      jsCookie.set("userInfo", JSON.stringify(formattedUser));
      toast.success(t.loginSuccess || "Đăng nhập thành công!");
      router.push((redirect as string) || "/");
    } catch (err) {
      const errorText = getError(err as CustomError);
      setErrorMessage(errorText);
      console.error("Login failed:", errorText);
    }
  }

  return (
    <EnteringBox
      title="login"
      submitHandler={LoginHandler}
      errorMessage={errorMessage}
    />
  );
};

export default Login;
