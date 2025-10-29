import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isAuth: false,
  phone: '',
  password: '',
  isUpdate: false,
  authToken: '',
  loginToken: '',
  fetchFeature: [],
  startProcessInstance: [],
  getFormSchema: {},
  completedTask: [],
  activeUserTaskKey: '',
  previousTaskKey: '',
  taskKeys: {},
};

const LoginReducer = createSlice({
  name: 'login',
  initialState,
  reducers: {
    setLoginSuccess: (state, { payload }) => {
      state.isAuth = payload;
    },
    setIsUpdate: (state, { payload }) => {
      state.isUpdate = payload;
    },

    setPhoneNumber: (state, { payload }) => {
      state.phone = payload;
    },
    setPassword: (state, { payload }) => {
      state.password = payload;
    },
    setAuthToken: (state, { payload }) => {
      state.authToken = payload;
    },
    setLoginToken: (state, { payload }) => {
      state.loginToken = payload;
    },

    setFetchFeature: (state, { payload }) => {
      state.fetchFeature = payload;
    },
    setStartProcessInstance: (state, { payload }) => {
      state.startProcessInstance = payload;
    },
    setGetFormSchema: (state, { payload }) => {
      state.getFormSchema = payload;
    },
    setCompleteTask: (state, { payload }) => {
      state.completedTask = payload;
    },
    setActiveUserTaskKey: (state, { payload }) => {
      state.activeUserTaskKey = payload || '';
    },
    setPreviousTaskKey: (state, { payload }) => {
      state.previousTaskKey = payload || '';
    },

    setTaskKey: (state, { payload }) => {
      const { keyName, value } = payload;
      (state.taskKeys as any)[keyName] = value;
    },

    clearTaskKeys: state => {
      state.taskKeys = {};
    },
  },
});

const { reducer, actions } = LoginReducer;
export const {
  setLoginSuccess,
  setPhoneNumber,
  setPassword,
  setAuthToken,
  setFetchFeature,
  setGetFormSchema,
  setStartProcessInstance,
  setCompleteTask,
  setLoginToken,
  setActiveUserTaskKey,
  setPreviousTaskKey,
  setTaskKey,
  clearTaskKeys,
} = actions;

export const userDetails = (state: any) => state.login.userDetails;
export const isAuth = (state: any) => state.login.isAuth;
export const loginToken = (state: any) => state.login.loginToken;
export const phone = (state: any) => state.login.phone;
export const password = (state: any) => state.login.password;
export const authToken = (state: any) => state.login.authToken;
export const fetchFeature = (state: any) => state.login.fetchFeature;
export const startProcessInstance = (state: any) =>
  state.login.startProcessInstance;
export const getFormSchema = (state: any) => state.login.getFormSchema;
export const completedTask = (state: any) => state.login.completedTask;
export const activeUserTaskKey = (state: any) => state.login.activeUserTaskKey;
export const previousTaskKey = (state: any) => state.login.previousTaskKey;
export const taskKeys = (state: any) => state.login.taskKeys;
export default reducer;
