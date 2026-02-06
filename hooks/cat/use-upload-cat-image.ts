import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Image } from "react-native";
import { supabase } from "@/lib/supabase";
import { getSignedUploadUrl, processImage, uploadToR2 } from "@/lib/upload";

type UploadCatImageInput = {
  catId: string;
  fileUri: string;
  fileSize: number;
  width?: number;
};

const useUploadCatImage = (catId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      catId,
      fileUri,
      fileSize,
      width,
    }: UploadCatImageInput) => {
      // 如果调用处已经传了尺寸，就不用 getSize 了
      let originalWidth = width;
      if (!originalWidth) {
        const size = await new Promise<{ width: number }>((resolve, reject) => {
          Image.getSize(fileUri, (w) => resolve({ width: w }), reject);
        });
        originalWidth = size.width;
      }

      const processed = await processImage(fileUri, originalWidth);

      const { signedUrl, publicUrl } = await getSignedUploadUrl(
        processed.type,
        fileSize,
        "cats",
      );

      await uploadToR2(signedUrl, processed.uri, processed.type);

      const { error: rpcError } = await supabase.rpc("add_cat_image", {
        p_cat_id: catId,
        p_url: publicUrl,
        p_thumbnail_url: publicUrl,
        p_width: processed.width,
        p_height: processed.height,
      });

      if (rpcError) {
        throw new Error("保存图片信息失败：" + rpcError.message);
      }

      return { publicUrl, width: processed.width, height: processed.height };
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["cat", catId] });
      await queryClient.invalidateQueries({ queryKey: ["cats"] });
    },
  });
};

export { useUploadCatImage };
