const express = require("express");
const sql = require("mssql");
const app = express();
const multer = require("multer");
const { s3Uploadv3 } = require("./s3");
const { getUserPresignedUrls } = require("./s3imageview.js");
const dotenv = require("dotenv");
const bodyParser = require("body-parser");
var AWS = require("aws-sdk");
AWS.config.update({ region: "eu-west-3" });
dotenv.config({ path: "./.env" });

//const upload = multer({ storage: storage });

/*const bucket_name = process.env.AWS_BUCKET_NAME;
console.log(bucket_name);
const bucket_region = process.env.AWS_BUCKET_REGION;
console.log(bucket_region);
const access_key = process.env.AWS_ACCESS_KEY;
console.log(access_key);
const secret_access_key = process.env.AWS_SECRET_KEY;
console.log(secret_access_key);

const s3 = new S3Client({
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY,
    secretAccessKey: process.env.AWS_SECRET_KEY,
  },
  region: process.env.AWS_BUCKET_REGION,
  logging: true,
});*/

//képfeltöltés
//each fileSize in Kb
//file mentése a filesystembe
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.split("/")[0] === "image") {
    cb(null, true);
  } else {
    cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE"), false);
  }
};

// ["image", "jpeg"]

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100000000000, files: 20 },
});
//const upload = multer({ storage: storage });

//mukodod file felöltes
/*app.post("/upload", upload.single("img", 20), async (req, res) => {
  //console.log("req.body", req.body);
  console.log(req.file);

  const params = {
    Bucket: bucket_name,
    Key: `uploads/${uuid()}-${file.originalname}`,
    Body: req.file.buffer,
    ContentType: req.file.mimetype,
  };

  const command = new PutObjectCommand(params);
  try {
    await s3.send(command);
  } catch (err) {
    console.log(err);
  }
});*/

app.post("/upload", upload.array("img"), async (req, res) => {
  //const id = req.params.id;
  // console.log(id);
  const albumid = req.body.caption;
  console.log(albumid);
  try {
    const results = await s3Uploadv3(req.files, albumid);
    console.log("Results: ", results);
    return res.json({ status: "success" });
  } catch (err) {
    console.log(err);
  }
});

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: "file is too large",
      });
    }

    if (error.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        message: "File limit reached",
      });
    }

    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        message: "File must be an image",
      });
    }
  }
});

//V2 VERZIO ami le fog járni
/*exports.s3Uploadv2 = async (files) => {
  const s3 = new S3();
  const params = files.map((file) => {
    return {
      Bucket: AWS_BUCKET_NAME,
      Key: `uploads/${uuid()}-${file.originalname}`,
      Body: file.buffer,
    };
  });
  return await Promise.all(params.map((param) => s3.upload(param).promise()));
};*/

/*exports.s3Uploadv3 = async (file) => {
  const s3client = new S3Client();

  const param = {
    Bucket: AWS_BUCKET_NAME,
    Key: `uploads/${uuid()}-${file.originalname}`,
    Body: file.buffer,
  };

  return s3client.send(new PutObjectCommand(param));
};*/

// Configuration object for connecting to the database
var config = {
  server: "magnetickiszolgalo.database.windows.net", //update me
  authentication: {
    type: "default",
    options: {
      userName: "matukityoadmin", //update me
      password: "MatuKityo2023?!", //update me
    },
  },
  options: {
    // If you are on Microsoft Azure, you need encryption:
    encrypt: true,
    database: "magneticdatabase", //update me
  },
};

app.get("/album/:id", async function (req, res) {
  const id = req.params.id;
  console.log("linkvege: " + id);
  const resultsPromise = await connectAndQuery(id);
  console.log("prmoise: " + resultsPromise);
  res.set("Content-Type", "text/plain");
  res.send(resultsPromise.toString());
});

app.use(express.json());
app.post("/pagerender", async function (req, res) {
  //kép lekérése
  //console.log("itt vagyunk", req.body);
  const { id } = req.body;
  if (!id)
    return res.status(400).json({ message: "id is required/ Bad request" });
  const { error, presignedUrls } = await getUserPresignedUrls(id);
  //console.log(presignedUrls);
  if (error) return res.status(400).json({ message: error.message });
  return res.json(presignedUrls);
});

async function connectAndQuery(link) {
  try {
    var poolConnection = await sql.connect(config);
    console.log("Sikerült elérni az adatbázis Kityo letsgooo");
    // tripvideo üres e lekérdezés
    var resultSet = await poolConnection
      .request()
      .query(`SELECT * FROM user_table WHERE userid = '${link}'`);

    console.log(resultSet);
    if (resultSet.recordset.length > 0) {
      console.log("Hello");
      poolConnection.close();
      return 1;
    } else {
      console.log("Nem Hello");
      poolConnection.close();
      return 0;
      // If the query does not return a row, render an error page
    }
    // close connection only when we're certain application is finished
  } catch (err) {
    console.error(err.message);
  }
}

app.listen(1234, () => console.log("Server listening on port 1234"));
