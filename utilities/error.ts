export interface CustomError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
}

const getError = (err: CustomError): string => {
  const message =
    err?.response?.data?.message ||
    err?.message ||
    "An unexpected error occurred";

  if (typeof message === "string") {
    if (message.includes("Invalid email or password")) {
      return "Invalid_email_or_password";
    }
    if (
      message.includes("Email is already registered") ||
      message.includes("Email already exists")
    ) {
      return "Email_already_exists";
    }
  }

  return message;
};

export { getError };
