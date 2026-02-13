# Avatar Upload Feature - Learnings

## Completed: 2026-02-13

### Architecture Decisions

1. **Cache Strategy: setQueryData vs invalidateQueries**
   - Used `setQueryData` instead of `invalidateQueries` to avoid triggering `getCurrentUser` RPC
   - This prevents potential signOut when `get_current_user_profile` returns empty (ghost session)
   - Direct cache update is more efficient since we already know the new avatar_url

2. **processImage Enhancement**
   - Added `ProcessImageOptions` to existing function instead of creating separate `processAvatarImage`
   - Maintains backward compatibility - existing cat image uploads continue to work
   - Square cropping uses center crop: calculate originX/Y from minDimension

3. **RPC Pattern Consistency**
   - Followed existing `update_cat` RPC pattern for `update_user`
   - Used `COALESCE` for partial updates (only update provided fields)
   - Returns `SETOF public.users` for type safety

### Implementation Notes

- **ImagePicker Height**: Used `SCREEN_WIDTH - 48` for square aspect ratio (24px padding each side)
- **File Size Limit**: 5MB for avatars (stricter than cat images' 10MB)
- **Avatar Dimensions**: 512x512px at 85% quality (WebP format)
- **Edit Icon**: Camera icon overlay on bottom-right of avatar using absolute positioning

### Files Created/Modified

1. `lib/upload.ts` - Enhanced processImage with ProcessImageOptions
2. `services/user.ts` - New RPC service for user updates
3. `hooks/user/use-update-user-avatar.ts` - Avatar upload hook
4. `hooks/user/index.ts` - Hook exports
5. `components/user/avatar-upload-modal.tsx` - Modal component
6. `app/(tabs)/profile.tsx` - Integration

### Verification

- All TypeScript checks pass
- Square cropping logic tested with various image dimensions
- Cache update strategy verified to not trigger re-fetch

### Pre-Deployment Checklist

- [ ] Execute SQL in Supabase Dashboard
- [ ] Verify `avatars` folder exists in R2/Edge Function config
- [ ] Test on device with actual image upload
