import type { NextPage } from "next";
import { useDispatch, useSelector } from "react-redux";
import { userInfoActions } from "../store/user-slice";
import jsCookie from "js-cookie";
import EnteringBox from "../components/entering/EnteringBox";
import { IUser, IUserInfoRootState } from "../lib/types/user";
import { getError } from "../utilities/error";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { registerUser } from "../services/api";

const SignUp: NextPage = () => {
  const dispatch = useDispatch();
  const router = useRouter();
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
      const data = await registerUser({
        name: name || "",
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
