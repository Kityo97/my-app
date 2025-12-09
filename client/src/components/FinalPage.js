import {
  Box,
  Button,
  CircularProgress,
  Image,
  Input,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import axios from "axios";
import React, { useState, useEffect } from "react";
import "../App.css";

const FinalPage = () => {
  const [imageUrls, setImageUrls] = useState([]);
  const queryParams = new URLSearchParams(window.location.search);
  const id = queryParams.get("id") || "local-demo";
  console.log("FINALPAGE", id);

  useEffect(() => {
    axios
      .post("/pagerender", { id: id })
      .then((res) => {
        setImageUrls(res.data);
      })
      .catch((err) => {
        console.log(err);
        setError(err.message);
      });
  }, [id]);

  const [error, setError] = useState("");

  return (
    <Box mt={6}>
      <Text textAlign="left" mb={4}>
        Posts
      </Text>
      <SimpleGrid columns={[3, 3, 3]} spacing={4}>
        {imageUrls?.length > 0 &&
          imageUrls.map((url) => (
            <Image
              borderRadius={5}
              src={url}
              alt="Image"
              key={url}
              height="100px"
              width="100px"
            />
          ))}
      </SimpleGrid>
    </Box>
  );
};
export default FinalPage;
