import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { supabase } from "./supabase";

type SignedUrlResponse = {
  signedUrl: string;
  publicUrl: string;
  key: string;
};

const getSignedUploadUrl = async (
  fileType: string,
  fileSize: number,
  folder: string = "cats",
): Promise<SignedUrlResponse> => {
  // 使用 SDK 调用，它会自动注入当前登录用户的 JWT 和项目的 Anon Key
  const { data, error } = await supabase.functions.invoke(
    "upload-image-action",
    {
      body: { fileType, fileSize, folder },
    },
  );

  if (error) {
    // 这里的 error 是 Supabase 封装过的
    throw new Error(error.message || "获取上传地址失败");
  }

  return data;
};

const uploadToR2 = async (
  signedUrl: string,
  fileUri: string,
  fileType: string,
): Promise<void> => {
  const response = await fetch(fileUri);
  const blob = await response.blob();

  const uploadResponse = await fetch(signedUrl, {
    method: "PUT",
    body: blob,
    headers: {
      "Content-Type": fileType,
    },
  });

  if (!uploadResponse.ok) {
    throw new Error("上传文件到服务器失败");
  }
};

type ProcessImageOptions = {
  maxWidth?: number;
  quality?: number;
  square?: boolean;
  squareSize?: number;
};

const processImage = async (
  uri: string,
  originalWidth: number,
  originalHeight?: number,
  options?: ProcessImageOptions,
) => {
  const maxWidth = options?.maxWidth ?? 1200;
  const quality = options?.quality ?? 0.7;
  const square = options?.square ?? false;
  const squareSize = options?.squareSize ?? 256;

  const context = ImageManipulator.manipulate(uri);

  if (square && originalHeight !== undefined) {
    const minDimension = Math.min(originalWidth, originalHeight);
    const originX = (originalWidth - minDimension) / 2;
    const originY = (originalHeight - minDimension) / 2;
    context.crop({
      originX,
      originY,
      width: minDimension,
      height: minDimension,
    });
    context.resize({ width: squareSize, height: squareSize });
  } else if (originalWidth > maxWidth) {
    context.resize({ width: maxWidth });
  }

  const renderedImage = await context.renderAsync();

  const result = await renderedImage.saveAsync({
    compress: quality,
    format: SaveFormat.WEBP,
  });

  return {
    ...result,
    type: "image/webp",
  };
};

export { getSignedUploadUrl, uploadToR2, processImage, ProcessImageOptions };
