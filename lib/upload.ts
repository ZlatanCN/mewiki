import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { File } from "expo-file-system";
import { fetch } from "expo/fetch";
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
  const file = new File(fileUri);

  if (!file.exists) {
    throw new Error("文件不存在");
  }

  const resp = await fetch(signedUrl, {
    method: "PUT",
    headers: {
      "Content-Type": fileType,
    },
    body: file, // 内部就是流式传输
  });

  if (!resp.ok) {
    throw new Error(`上传失败: ${resp.status}`);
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
