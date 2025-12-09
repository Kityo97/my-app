const {
  S3Client,
  ListObjectsV2Command,
  GetObjectCommand,
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
//import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client();
//const bucket = process.env.AWS_BUCKET_NAME;

const getImageKeysByUser = async (userId) => {
  const command = new ListObjectsV2Command({
    Bucket: process.env.AWS_BUCKET_NAME,
    Prefix: userId,
  });

  const { Contents = [] } = await s3.send(command);

  return Contents.sort(
    (a, b) => new Date(b.LastModified) - new Date(a.LastModified)
  ).map((image) => image.Key);
};

exports.getUserPresignedUrls = async (userId) => {
  try {
    //console.log(`Getting presigned urls for user ${userId}`);
    //console.log(process.env.AWS_BUCKET_NAME);
    const imageKeys = await getImageKeysByUser(userId);
    const presignedUrls = await Promise.all(
      imageKeys.map((key) => {
        const command = new GetObjectCommand({
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: key,
        });
        return getSignedUrl(s3, command, { expiresIn: 900 }); // default
      })
    );
    return { presignedUrls };
  } catch (error) {
    console.log(error);
    return { error };
  }
};
