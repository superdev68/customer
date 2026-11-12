import type { NextPage } from "next";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import jsCookie from "js-cookie";
import EnteringBox from "../components/entering/EnteringBox";
import { IUser, IUserInfoRootState } from "../lib/types/user";
import { userInfoActions } from "../store/user-slice";
import { getError } from "../utilities/error";
import { useEffect, useState } from "react";
import { loginUser } from "../services/api";

const Login: NextPage = () => {
  const dispatch = useDispatch();
  const router = useRouter();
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
        isAdmin: data.isAdmin ?? (data.role === "ADMIN"),
      };

      dispatch(userInfoActions.userLogin(formattedUser));
      jsCookie.set("userInfo", JSON.stringify(formattedUser));
      router.push((redirect as string) || "/");
    } catch (err: any) {
      const errorText = getError(err);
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
