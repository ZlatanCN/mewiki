import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Image } from "react-native";
import { supabase } from "@/lib/supabase";
import { getSignedUploadUrl, uploadToR2 } from "@/lib/upload";

type UploadCatImageInput = {
  catId: string;
  fileUri: string;
  fileType: string;
  fileSize: number;
  width?: number;
  height?: number;
};

const useUploadCatImage = (catId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      catId,
      fileUri,
      fileType,
      fileSize,
      width,
      height,
    }: UploadCatImageInput) => {
      // 如果调用处已经传了尺寸，就不用 getSize 了
      let finalWidth = width;
      let finalHeight = height;

      if (!finalWidth || !finalHeight) {
        const size = await new Promise<{ width: number; height: number }>(
          (resolve, reject) => {
            Image.getSize(
              fileUri,
              (w, h) => resolve({ width: w, height: h }),
              reject,
            );
          },
        );
        finalWidth = size.width;
        finalHeight = size.height;
      }

      const { signedUrl, publicUrl } = await getSignedUploadUrl(
        fileType,
        fileSize,
        "cats",
      );

      await uploadToR2(signedUrl, fileUri, fileType);

      const { error: rpcError } = await supabase.rpc("add_cat_image", {
        p_cat_id: catId,
        p_url: publicUrl,
        p_thumbnail_url: publicUrl,
        p_width: finalWidth,
        p_height: finalHeight,
      });

      if (rpcError) {
        throw new Error("保存图片信息失败：" + rpcError.message);
      }

      return { publicUrl, width, height };
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["cat", catId] });
      await queryClient.invalidateQueries({ queryKey: ["cats"] });
    },
  });
};

export { useUploadCatImage };
