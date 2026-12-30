import mongoose from "mongoose";

const videoSchema = new mongoose.Schema({
  Path: {
    type: String,
  },
  Size: {
    type: Number,
  },
  LastAccessTime: {
    type: String,
  },
  CreatedAt: {
    type: String,
  },
  Name: {
    type: String,
  },
  ThumbNail: {
    type: String,
  },
  Type: {
    type: String,
  },
  Disk: {
    type: String,
  },
  Height: {
    type: Number,
  },
  Width: {
    type: Number,
  },
  Duration: {
    type: Number,
  },
  ImagePath: {
    type: String,
  },
  Folder: {
    type: String,
  },
  DirectoryName: {
    type: String,
  },
  Favorite: {
    type: Boolean,
    default: false,
  },
  WatchCount: {
    type: Number,
    default: 0,
  },
  LastWatchedAt: {
    type: String,
  },
});

videoSchema.methods.getVideoList = function ({
  skip,
  limit,
}: {
  skip: number;
  limit: number;
}) {
  console.log(skip, limit);
};

if (process.env.NODE_ENV !== "production" && mongoose.models.Video) {
  delete mongoose.models.Video;
}

const Video = mongoose.models.Video || mongoose.model("Video", videoSchema);
export default Video;
