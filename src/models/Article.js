import mongoose, { Schema } from 'mongoose';

const articleSchema = new mongoose.Schema(
  {
    img: {
      type: String,
      default: 'https://ftp.goit.study/img/habits/68498236a100312bea001fe6.webp',
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250,
    },
    article: {
      type: String,
      required: true,
      maxlength: 3000,
      trim: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    rate: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true, versionKey: false },
);

export const Article = mongoose.model('Article', articleSchema);
