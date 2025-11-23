import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  text: String,
  createdAt: { type: Date, default: Date.now },
});

const videoSchema = new mongoose.Schema({
  title: String,
  url: String,
  thumbnail: String,
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  comments: [commentSchema],
  views: { type: Number, default: 0 },
  progress: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, time: Number, updatedAt: Date }]

});

const pdfSchema = new mongoose.Schema({
  title: String,
  url: String,
});

const quizSchema = new mongoose.Schema({
  question: String,
  options: [String],
  correctAnswer: String,
});

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, default: 0 },
    category: { type: String },
    thumbnail: { type: String },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    videos: [videoSchema],
    pdfs: [pdfSchema],
    quizzes: [quizSchema],
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export default mongoose.models.Course || mongoose.model("Course", courseSchema);
