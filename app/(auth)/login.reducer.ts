type LoginState =
  | {
      email: string;
      password: string;
      status: "idle" | "loading" | "success";
    }
  | {
      email: string;
      password: string;
      status: "error";
      error: {
        type: "email" | "password" | "general";
        message: string;
      };
    };

type LoginAction =
  | { type: "SET_EMAIL"; payload: string }
  | { type: "SET_PASSWORD"; payload: string }
  | { type: "SUBMIT" }
  | { type: "SUCCESS" }
  | {
      type: "ERROR";
      payload: {
        type: "email" | "password" | "general";
        message: string;
      };
    }
  | { type: "RESET" };

const initialState: LoginState = {
  email: "",
  password: "",
  status: "idle",
};

const loginReducer = (state: LoginState, action: LoginAction): LoginState => {
  switch (action.type) {
    case "SET_EMAIL":
      return { ...state, email: action.payload };
    case "SET_PASSWORD":
      return { ...state, password: action.payload };
    case "SUBMIT":
      return {
        email: state.email,
        password: state.password,
        status: "loading",
      };
    case "SUCCESS":
      return {
        email: state.email,
        password: state.password,
        status: "success",
      };
    case "ERROR":
      return {
        email: state.email,
        password: state.password,
        status: "error",
        error: action.payload,
      };
    case "RESET":
      return initialState;
    default:
      return state;
  }
};

export { loginReducer, initialState };
