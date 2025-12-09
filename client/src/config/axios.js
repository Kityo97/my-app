import axios from "axios";

const baseURL = process.env.REACT_APP_API_URL;
const USER_ID = "058ab340-52d6-4b6a-bffc-b2d0cdee6d56";
const axiosClient = axios.create({
  baseURL,
  headers: {
    "x-user-id": USER_ID,
  },
});

export default axiosClient;
