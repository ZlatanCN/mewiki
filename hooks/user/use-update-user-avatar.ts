import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Image } from "react-native";
import { getSignedUploadUrl, processImage, uploadToR2 } from "@/lib/upload";
import { updateUserAvatar } from "@/services/user";

type UploadAvatarInput = {
  fileUri: string;
  fileSize: number;
  width?: number;
  height?: number;
};

const useUpdateUserAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      fileUri,
      fileSize,
      width,
      height,
    }: UploadAvatarInput) => {
      let originalWidth = width;
      let originalHeight = height;

      if (originalWidth === undefined || originalHeight === undefined) {
        const size = await new Promise<{ width: number; height: number }>(
          (resolve, reject) => {
            Image.getSize(
              fileUri,
              (w, h) => resolve({ width: w, height: h }),
              reject,
            );
          },
        );
        originalWidth = size.width;
        originalHeight = size.height;
      }

      const processed = await processImage(
        fileUri,
        originalWidth,
        originalHeight,
        {
          square: true,
          squareSize: 512,
          quality: 0.85,
        },
      );

      const { signedUrl, publicUrl } = await getSignedUploadUrl(
        processed.type,
        fileSize,
        "avatars",
      );

      await uploadToR2(signedUrl, processed.uri, processed.type);

      await updateUserAvatar(publicUrl);

      return { publicUrl };
    },
    onSuccess: async (data) => {
      queryClient.setQueryData(["auth-user"], (oldData: any) => {
        if (!oldData) return oldData;
        return { ...oldData, avatar_url: data.publicUrl };
      });
    },
  });
};

export { useUpdateUserAvatar };
