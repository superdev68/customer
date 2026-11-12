export interface IUser {
  _id?: string | number;
  id?: number | string;
  name?: string;
  password?: string;
  email: string;
  isAdmin?: boolean;
  role?: string;
  token?: string;
}

export interface IUserInfo {
  userInformation: IUser | null;
}

//RootState interface=> used for state type in useSelector hook

export interface IUserInfoRootState {
  userInfo: IUserInfo;
}
