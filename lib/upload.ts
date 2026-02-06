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

const processImage = async (uri: string, originalWidth: number) => {
  // 1. 创建操作上下文 (Context)
  const context = ImageManipulator.manipulate(uri);

  // 2. 只有当原图宽度大于 1200px 时，才执行链式调用的 resize
  if (originalWidth > 1200) {
    context.resize({ width: 1200 });
  }

  // 3. 渲染图片 (在后台线程执行所有已编排的任务)
  const renderedImage = await context.renderAsync();

  // 4. 保存结果并应用压缩选项 (SaveOptions)
  const result = await renderedImage.saveAsync({
    compress: 0.7,
    format: SaveFormat.WEBP,
  });

  return {
    ...result,
    type: "image/webp",
  };
};

export { getSignedUploadUrl, uploadToR2, processImage };
