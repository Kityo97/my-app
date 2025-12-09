const AWS = require("aws-sdk");
const editly = require("editly");

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
});

const params = {
  Bucket: "magneticmemoriesbucket",
  Prefix: "058ab340-52d6-4b6a-bffc-b2d0cdee6d56/",
};

s3.listObjectsV2(params, (err, data) => {
  if (err) console.error(err);
  const images = data.Contents.filter(
    (object) => object.Key.endsWith(".jpg") || object.Key.endsWith(".png")
  );
  const clips = images.map((image) => ({
    type: "image",
    path: `data:image/jpeg;base64,${s3
      .getObject({ Bucket: params.Bucket, Key: image.Key })
      .createReadStream()
      .pipe(require("stream-to-buffer"))
      .buffer.toString("base64")}`,
  }));

  const editly = new Editly({
    width: 1920,
    height: 1080,
    fps: 30,
    clips,
    //audioFilePath: "path/to/audio.mp3",
  });
});
