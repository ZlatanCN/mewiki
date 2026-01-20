import type { Cat } from "@/types/cat";
import { Comment } from "@/types/comment";

const MOCK_CATS: Cat[] = [
  {
    id: "1",
    name: "大二",
    description: "性格温顺，喜欢晒太阳，经常在食堂门口睡懒觉",
    status: "campus",
    location_name: "南区食堂门口",
    cover_images: [
      {
        id: "img1",
        url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200",
        width: 400,
        height: 400,
      },
      {
        id: "img9",
        url: "https://images.unsplash.com/photo-1561948955-570b270e7c36?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1561948955-570b270e7c36?w=200",
        width: 400,
        height: 380,
      },
      {
        id: "img2",
        url: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=200",
        width: 400,
        height: 500,
      },
    ],
    tags: [
      { id: "t1", name: "亲人", color: "#22C55E" },
      { id: "t2", name: "橘猫", color: "#F59E0B" },
    ],
    likes_count: 128,
    is_liked: false,
    last_active_at: "2026-01-18T10:30:00Z",
    created_by: {
      id: "u1",
      name: "猫猫爱好者",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u1",
    },
    created_at: "2025-09-01T00:00:00Z",
    updated_at: "2026-01-18T10:30:00Z",
  },
  {
    id: "2",
    name: "小白",
    description: "全身雪白，眼睛是蓝色的，特别爱干净",
    status: "campus",
    location_name: "图书馆一楼",
    cover_images: [
      {
        id: "img2",
        url: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=200",
        width: 400,
        height: 500,
      },
    ],
    tags: [
      { id: "t3", name: "白猫", color: "#F3F4F6" },
      { id: "t4", name: "高冷", color: "#6B7280" },
    ],
    likes_count: 89,
    is_liked: true,
    last_active_at: "2026-01-17T15:20:00Z",
    created_by: {
      id: "u2",
      name: "铲屎官小王",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u2",
    },
    created_at: "2025-08-15T00:00:00Z",
    updated_at: "2026-01-17T15:20:00Z",
  },
  {
    id: "3",
    name: "黑糖",
    description: "全黑但是胸口有一撮白毛，性格活泼好动",
    status: "campus",
    location_name: "体育馆旁边",
    cover_images: [
      {
        id: "img3",
        url: "https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=200",
        width: 400,
        height: 350,
      },
    ],
    tags: [
      { id: "t5", name: "黑猫", color: "#1F2937" },
      { id: "t6", name: "活泼", color: "#EC4899" },
    ],
    likes_count: 256,
    is_liked: false,
    last_active_at: "2026-01-18T08:45:00Z",
    created_by: {
      id: "u3",
      name: "爱猫人士",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u3",
    },
    created_at: "2025-10-20T00:00:00Z",
    updated_at: "2026-01-18T08:45:00Z",
  },
  {
    id: "4",
    name: "花花",
    description: "三花猫，额头有花纹，很会撒娇",
    status: "reserved",
    location_name: "研究生宿舍楼下",
    cover_images: [
      {
        id: "img4",
        url: "https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=200",
        width: 400,
        height: 550,
      },
    ],
    tags: [
      { id: "t7", name: "三花", color: "#EC4899" },
      { id: "t1", name: "亲人", color: "#22C55E" },
    ],
    likes_count: 342,
    is_liked: false,
    last_active_at: "2026-01-16T14:00:00Z",
    created_by: {
      id: "u4",
      name: "宿舍管理员",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u4",
    },
    created_at: "2025-07-01T00:00:00Z",
    updated_at: "2026-01-16T14:00:00Z",
  },
  {
    id: "5",
    name: "胖橘",
    description: "因为太胖了所以叫胖橘，其实才一岁",
    status: "campus",
    location_name: "北区便利店门口",
    cover_images: [
      {
        id: "img5",
        url: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=200",
        width: 400,
        height: 450,
      },
    ],
    tags: [
      { id: "t2", name: "橘猫", color: "#F59E0B" },
      { id: "t8", name: "胖", color: "#EF4444" },
    ],
    likes_count: 567,
    is_liked: true,
    last_active_at: "2026-01-18T12:00:00Z",
    created_by: {
      id: "u5",
      name: "便利店店员",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u5",
    },
    created_at: "2025-06-15T00:00:00Z",
    updated_at: "2026-01-18T12:00:00Z",
  },
  {
    id: "6",
    name: "警长",
    description: "黑白对称，像戴面具一样，很聪明",
    status: "campus",
    location_name: "计算机楼",
    cover_images: [
      {
        id: "img6",
        url: "https://images.unsplash.com/photo-1529778873920-4da4926a7071?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1529778873920-4da4926a7071?w=200",
        width: 400,
        height: 480,
      },
    ],
    tags: [
      { id: "t9", name: "奶牛", color: "#2D3436" },
      { id: "t10", name: "聪明", color: "#8B5CF6" },
    ],
    likes_count: 199,
    is_liked: false,
    last_active_at: "2026-01-17T20:30:00Z",
    created_by: {
      id: "u6",
      name: "CS学生",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u6",
    },
    created_at: "2025-11-01T00:00:00Z",
    updated_at: "2026-01-17T20:30:00Z",
  },
  {
    id: "7",
    name: "奶奶",
    description: "年龄最大的猫，很慈祥，不太爱动",
    status: "graduated",
    location_name: "已毕业",
    cover_images: [
      {
        id: "img7",
        url: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=200",
        width: 400,
        height: 400,
      },
    ],
    tags: [
      { id: "t11", name: "老猫", color: "#6B7280" },
      { id: "t1", name: "亲人", color: "#22C55E" },
    ],
    likes_count: 892,
    is_liked: true,
    last_active_at: "2025-12-20T10:00:00Z",
    created_by: {
      id: "u7",
      name: "老住户",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u7",
    },
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2025-12-20T10:00:00Z",
  },
  {
    id: "8",
    name: "小橘",
    description: "刚出生几个月的小橘猫，非常活泼",
    status: "campus",
    location_name: "花坛附近",
    cover_images: [
      {
        id: "img8",
        url: "https://images.unsplash.com/photo-1596854407944-bf87f6fdd49e?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1596854407944-bf87f6fdd49e?w=200",
        width: 400,
        height: 420,
      },
    ],
    tags: [
      { id: "t2", name: "橘猫", color: "#F59E0B" },
      { id: "t6", name: "活泼", color: "#EC4899" },
    ],
    likes_count: 445,
    is_liked: false,
    last_active_at: "2026-01-18T11:15:00Z",
    created_by: {
      id: "u8",
      name: "大一新生",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u8",
    },
    created_at: "2025-12-01T00:00:00Z",
    updated_at: "2026-01-18T11:15:00Z",
  },
  {
    id: "9",
    name: "奥利奥",
    description: "黑白相间，四脚穿白袜子，喜欢玩毛线球",
    status: "campus",
    location_name: "教一楼大厅",
    cover_images: [
      {
        id: "img9",
        url: "https://images.unsplash.com/photo-1561948955-570b270e7c36?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1561948955-570b270e7c36?w=200",
        width: 400,
        height: 380,
      },
    ],
    tags: [
      { id: "t9", name: "奶牛", color: "#2D3436" },
      { id: "t12", name: "调皮", color: "#F97316" },
    ],
    likes_count: 178,
    is_liked: false,
    last_active_at: "2026-01-17T16:45:00Z",
    created_by: {
      id: "u9",
      name: "老师",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u9",
    },
    created_at: "2025-09-20T00:00:00Z",
    updated_at: "2026-01-17T16:45:00Z",
  },
  {
    id: "10",
    name: "奶茶",
    description: "银渐层，性格温顺像奶茶一样",
    status: "campus",
    location_name: "咖啡馆门口",
    cover_images: [
      {
        id: "img10",
        url: "https://images.unsplash.com/photo-1519052537078-e6302a4968d4?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1519052537078-e6302a4968d4?w=200",
        width: 400,
        height: 460,
      },
    ],
    tags: [
      { id: "t13", name: "银渐层", color: "#9CA3AF" },
      { id: "t1", name: "亲人", color: "#22C55E" },
    ],
    likes_count: 623,
    is_liked: true,
    last_active_at: "2026-01-18T09:30:00Z",
    created_by: {
      id: "u10",
      name: "咖啡馆老板",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u10",
    },
    created_at: "2025-08-01T00:00:00Z",
    updated_at: "2026-01-18T09:30:00Z",
  },
  {
    id: "11",
    name: "毛毛",
    description: "长毛猫，毛发特别浓密，冬天像一团毛球",
    status: "campus",
    location_name: "行政楼门口",
    cover_images: [
      {
        id: "img11",
        url: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400&h=600",
        thumbnail_url:
          "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=200&h=300",
        width: 400,
        height: 600,
      },
    ],
    tags: [
      { id: "t14", name: "长毛", color: "#D1D5DB" },
      { id: "t4", name: "高冷", color: "#6B7280" },
    ],
    likes_count: 234,
    is_liked: false,
    last_active_at: "2026-01-16T13:20:00Z",
    created_by: {
      id: "u11",
      name: "行政老师",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u11",
    },
    created_at: "2025-07-15T00:00:00Z",
    updated_at: "2026-01-16T13:20:00Z",
  },
  {
    id: "12",
    name: "跳跳",
    description: "最会跳高的猫，能跳上很高的台阶",
    status: "campus",
    location_name: "操场看台",
    cover_images: [
      {
        id: "img12",
        url: "https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=400&h=500",
        thumbnail_url:
          "https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=200&h=250",
        width: 400,
        height: 500,
      },
    ],
    tags: [
      { id: "t6", name: "活泼", color: "#EC4899" },
      { id: "t15", name: "运动健将", color: "#14B8A6" },
    ],
    likes_count: 378,
    is_liked: false,
    last_active_at: "2026-01-18T07:00:00Z",
    created_by: {
      id: "u12",
      name: "体育部",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u12",
    },
    created_at: "2025-10-05T00:00:00Z",
    updated_at: "2026-01-18T07:00:00Z",
  },
  {
    id: "13",
    name: "元宝",
    description: "金渐层，毛色像元宝一样金灿灿的",
    status: "reserved",
    location_name: "等待领养",
    cover_images: [
      {
        id: "img13",
        url: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=400&h=550",
        thumbnail_url:
          "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=200&h=275",
        width: 400,
        height: 550,
      },
    ],
    tags: [
      { id: "t16", name: "金渐层", color: "#FBBF24" },
      { id: "t17", name: "已预约", color: "#EAB308" },
    ],
    likes_count: 1024,
    is_liked: true,
    last_active_at: "2026-01-18T06:00:00Z",
    created_by: {
      id: "u13",
      name: "领养中心",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u13",
    },
    created_at: "2025-11-20T00:00:00Z",
    updated_at: "2026-01-18T06:00:00Z",
  },
  {
    id: "14",
    name: "默默",
    description: "玳瑁猫，比较害羞，不太亲人但很安静",
    status: "campus",
    location_name: "后山小树林",
    cover_images: [
      {
        id: "img14",
        url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&h=480",
        thumbnail_url:
          "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200&h=240",
        width: 400,
        height: 480,
      },
    ],
    tags: [
      { id: "t18", name: "玳瑁", color: "#8B5CF6" },
      { id: "t4", name: "高冷", color: "#6B7280" },
    ],
    likes_count: 156,
    is_liked: false,
    last_active_at: "2026-01-17T18:00:00Z",
    created_by: {
      id: "u14",
      name: "环保社团",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u14",
    },
    created_at: "2025-09-10T00:00:00Z",
    updated_at: "2026-01-17T18:00:00Z",
  },
  {
    id: "15",
    name: "乐乐",
    description: "狸花猫，特别爱笑，眼睛弯弯的",
    status: "campus",
    location_name: "学生活动中心",
    cover_images: [
      {
        id: "img15",
        url: "https://images.unsplash.com/photo-1529778873920-4da4926a7071?w=400&h=520",
        thumbnail_url:
          "https://images.unsplash.com/photo-1529778873920-4da4926a7071?w=200&h=260",
        width: 400,
        height: 520,
      },
    ],
    tags: [
      { id: "t19", name: "狸花", color: "#EAB308" },
      { id: "t20", name: "爱笑", color: "#F472B6" },
    ],
    likes_count: 467,
    is_liked: false,
    last_active_at: "2026-01-18T10:00:00Z",
    created_by: {
      id: "u15",
      name: "学生会",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u15",
    },
    created_at: "2025-08-25T00:00:00Z",
    updated_at: "2026-01-18T10:00:00Z",
  },
  {
    id: "16",
    name: "豆豆",
    description: "眼睛圆圆的，像两颗黑豆豆",
    status: "campus",
    location_name: "教学楼A座",
    cover_images: [
      {
        id: "img16",
        url: "https://images.unsplash.com/photo-1612439666274-4e1b6628d711?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1612439666274-4e1b6628d711?w=200",
        width: 400,
        height: 440,
      },
    ],
    tags: [
      { id: "t1", name: "亲人", color: "#22C55E" },
      { id: "t21", name: "圆眼", color: "#EF4444" },
    ],
    likes_count: 234,
    is_liked: false,
    last_active_at: "2026-01-18T08:00:00Z",
    created_by: {
      id: "u16",
      name: "大一新生",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u16",
    },
    created_at: "2025-12-10T00:00:00Z",
    updated_at: "2026-01-18T08:00:00Z",
  },
  {
    id: "17",
    name: "雪花",
    description: "全身白毛，只有尾巴尖是黑色的",
    status: "campus",
    location_name: "图书馆二楼",
    cover_images: [
      {
        id: "img17",
        url: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=200",
        width: 400,
        height: 520,
      },
    ],
    tags: [
      { id: "t3", name: "白猫", color: "#F3F4F6" },
      { id: "t1", name: "亲人", color: "#22C55E" },
    ],
    likes_count: 345,
    is_liked: true,
    last_active_at: "2026-01-17T14:30:00Z",
    created_by: {
      id: "u17",
      name: "图书馆管理员",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u17",
    },
    created_at: "2025-11-01T00:00:00Z",
    updated_at: "2026-01-17T14:30:00Z",
  },
  {
    id: "18",
    name: "虎斑",
    description: "身上有漂亮的虎斑纹，很威严",
    status: "campus",
    location_name: "生物楼",
    cover_images: [
      {
        id: "img18",
        url: "https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=200",
        width: 400,
        height: 360,
      },
    ],
    tags: [
      { id: "t22", name: "虎斑", color: "#F59E0B" },
      { id: "t10", name: "聪明", color: "#8B5CF6" },
    ],
    likes_count: 289,
    is_liked: false,
    last_active_at: "2026-01-18T09:00:00Z",
    created_by: {
      id: "u18",
      name: "生物系学生",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u18",
    },
    created_at: "2025-10-15T00:00:00Z",
    updated_at: "2026-01-18T09:00:00Z",
  },
  {
    id: "19",
    name: "汤圆",
    description: "圆滚滚的身体，像汤圆一样软糯",
    status: "campus",
    location_name: "西区食堂",
    cover_images: [
      {
        id: "img19",
        url: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=200",
        width: 400,
        height: 400,
      },
    ],
    tags: [
      { id: "t8", name: "胖", color: "#EF4444" },
      { id: "t1", name: "亲人", color: "#22C55E" },
    ],
    likes_count: 567,
    is_liked: true,
    last_active_at: "2026-01-18T11:30:00Z",
    created_by: {
      id: "u19",
      name: "食堂阿姨",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u19",
    },
    created_at: "2025-09-15T00:00:00Z",
    updated_at: "2026-01-18T11:30:00Z",
  },
  {
    id: "20",
    name: "琥珀",
    description: "眼睛是琥珀色的，在阳光下会发光",
    status: "reserved",
    location_name: "艺术楼",
    cover_images: [
      {
        id: "img20",
        url: "https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=200",
        width: 400,
        height: 480,
      },
    ],
    tags: [
      { id: "t23", name: "异瞳", color: "#F59E0B" },
      { id: "t4", name: "高冷", color: "#6B7280" },
    ],
    likes_count: 456,
    is_liked: false,
    last_active_at: "2026-01-16T16:00:00Z",
    created_by: {
      id: "u20",
      name: "艺术学院学生",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u20",
    },
    created_at: "2025-08-20T00:00:00Z",
    updated_at: "2026-01-16T16:00:00Z",
  },
  {
    id: "21",
    name: "点点",
    description: "全身布满了大小不一的黑点，像星空一样",
    status: "campus",
    location_name: "校医院门口",
    cover_images: [
      {
        id: "img21",
        url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200",
        width: 400,
        height: 420,
      },
    ],
    tags: [
      { id: "t24", name: "奶牛", color: "#2D3436" },
      { id: "t6", name: "活泼", color: "#EC4899" },
    ],
    likes_count: 189,
    is_liked: false,
    last_active_at: "2026-01-18T07:30:00Z",
    created_by: {
      id: "u21",
      name: "校医",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u21",
    },
    created_at: "2025-11-25T00:00:00Z",
    updated_at: "2026-01-18T07:30:00Z",
  },
  {
    id: "22",
    name: "年糕",
    description: "软软糯糕的名字，性格也是软软糯糯的",
    status: "campus",
    location_name: "东区花园",
    cover_images: [
      {
        id: "img22",
        url: "https://images.unsplash.com/photo-1561948955-570b270e7c36?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1561948955-570b270e7c36?w=200",
        width: 400,
        height: 460,
      },
    ],
    tags: [
      { id: "t1", name: "亲人", color: "#22C55E" },
      { id: "t25", name: "黏人", color: "#EC4899" },
    ],
    likes_count: 345,
    is_liked: true,
    last_active_at: "2026-01-17T19:00:00Z",
    created_by: {
      id: "u22",
      name: "园艺社",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u22",
    },
    created_at: "2025-10-30T00:00:00Z",
    updated_at: "2026-01-17T19:00:00Z",
  },
  {
    id: "23",
    name: "麻薯",
    description: "因为太黏人了，像麻薯一样甩不掉",
    status: "campus",
    location_name: "研究生院",
    cover_images: [
      {
        id: "img23",
        url: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=200",
        width: 400,
        height: 500,
      },
    ],
    tags: [
      { id: "t25", name: "黏人", color: "#EC4899" },
      { id: "t1", name: "亲人", color: "#22C55E" },
    ],
    likes_count: 234,
    is_liked: false,
    last_active_at: "2026-01-18T10:30:00Z",
    created_by: {
      id: "u23",
      name: "研究生",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u23",
    },
    created_at: "2025-12-05T00:00:00Z",
    updated_at: "2026-01-18T10:30:00Z",
  },
  {
    id: "24",
    name: "球球",
    description: "整个身子圆滚滚的，像一个毛线球",
    status: "campus",
    location_name: "老体育馆",
    cover_images: [
      {
        id: "img24",
        url: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=200",
        width: 400,
        height: 380,
      },
    ],
    tags: [
      { id: "t8", name: "胖", color: "#EF4444" },
      { id: "t6", name: "活泼", color: "#EC4899" },
    ],
    likes_count: 456,
    is_liked: false,
    last_active_at: "2026-01-17T12:00:00Z",
    created_by: {
      id: "u24",
      name: "体育馆管理员",
      avatar_url: "https://api.dicebear/avataa.com/7.xars/svg?seed=u24",
    },
    created_at: "2025-09-05T00:00:00Z",
    updated_at: "2026-01-17T12:00:00Z",
  },
  {
    id: "25",
    name: "元宵",
    description: "白色毛发中带有一点点黄色花纹",
    status: "campus",
    location_name: "元宵节广场",
    cover_images: [
      {
        id: "img25",
        url: "https://images.unsplash.com/photo-1519052537078-e6302a4968d4?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1519052537078-e6302a4968d4?w=200",
        width: 400,
        height: 440,
      },
    ],
    tags: [
      { id: "t3", name: "白猫", color: "#F3F4F6" },
      { id: "t2", name: "橘猫", color: "#F59E0B" },
    ],
    likes_count: 567,
    is_liked: true,
    last_active_at: "2026-01-18T13:00:00Z",
    created_by: {
      id: "u25",
      name: "元宵节筹办组",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u25",
    },
    created_at: "2025-02-12T00:00:00Z",
    updated_at: "2026-01-18T13:00:00Z",
  },
  {
    id: "26",
    name: "老白",
    description: "陪伴了我们八年的老猫，2024年冬天去了喵星",
    status: "deceased",
    location_name: "永远怀念",
    cover_images: [
      {
        id: "img26",
        url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200",
        width: 400,
        height: 450,
      },
    ],
    tags: [
      { id: "t3", name: "白猫", color: "#F3F4F6" },
      { id: "t26", name: "回忆", color: "#9CA3AF" },
    ],
    likes_count: 2345,
    is_liked: true,
    last_active_at: "2024-12-15T08:00:00Z",
    created_by: {
      id: "u26",
      name: "老学长",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u26",
    },
    created_at: "2017-09-01T00:00:00Z",
    updated_at: "2024-12-15T08:00:00Z",
  },
  {
    id: "27",
    name: "阿福",
    description: "曾经是流浪猫，后来被收编，在2025年夏天安详离世",
    status: "deceased",
    location_name: "喵星",
    cover_images: [
      {
        id: "img27",
        url: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=200",
        width: 400,
        height: 420,
      },
    ],
    tags: [
      { id: "t9", name: "奶牛", color: "#2D3436" },
      { id: "t27", name: "RIP", color: "#6B7280" },
    ],
    likes_count: 1890,
    is_liked: false,
    last_active_at: "2025-07-20T10:00:00Z",
    created_by: {
      id: "u27",
      name: "爱心社团",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u27",
    },
    created_at: "2020-03-15T00:00:00Z",
    updated_at: "2025-07-20T10:00:00Z",
  },
  {
    id: "28",
    name: "乖乖",
    description: "最亲人的小橘猫，2024年秋天被好心人领养后去了喵星",
    status: "deceased",
    location_name: "在喵星等你",
    cover_images: [
      {
        id: "img28",
        url: "https://images.unsplash.com/photo-1596854407944-bf87f6fdd49e?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1596854407944-bf87f6fdd49e?w=200",
        width: 400,
        height: 400,
      },
    ],
    tags: [
      { id: "t2", name: "橘猫", color: "#F59E0B" },
      { id: "t1", name: "亲人", color: "#22C55E" },
    ],
    likes_count: 1678,
    is_liked: true,
    last_active_at: "2024-10-05T14:30:00Z",
    created_by: {
      id: "u28",
      name: "大四学姐",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u28",
    },
    created_at: "2022-05-10T00:00:00Z",
    updated_at: "2024-10-05T14:30:00Z",
  },
];

const MOCK_UNIVERSITIES = [
  { id: "uni-1", name: "清华大学" },
  { id: "uni-2", name: "北京大学" },
  { id: "uni-3", name: "复旦大学" },
  { id: "uni-4", name: "浙江大学" },
  { id: "uni-5", name: "上海交通大学" },
] as const;

const MOCK_CAMPUSES = [
  { id: "campus-1", university_id: "uni-1", name: "主校区（海淀区）" },
  { id: "campus-2", university_id: "uni-1", name: "昌平校区" },
  { id: "campus-3", university_id: "uni-1", name: "深圳研究院" },
  { id: "campus-4", university_id: "uni-2", name: "燕园校区" },
  { id: "campus-5", university_id: "uni-2", name: "医学部校区" },
  { id: "campus-6", university_id: "uni-3", name: "邯郸校区" },
  { id: "campus-7", university_id: "uni-3", name: "枫林校区" },
  { id: "campus-8", university_id: "uni-3", name: "江湾校区" },
  { id: "campus-9", university_id: "uni-4", name: "紫金港校区" },
  { id: "campus-10", university_id: "uni-4", name: "玉泉校区" },
  { id: "campus-11", university_id: "uni-4", name: "西溪校区" },
  { id: "campus-12", university_id: "uni-4", name: "华家池校区" },
  { id: "campus-13", university_id: "uni-5", name: "闵行校区" },
  { id: "campus-14", university_id: "uni-5", name: "徐汇校区" },
  { id: "campus-15", university_id: "uni-5", name: "法华校区" },
] as const;

const MOCK_COMMENTS: Comment[] = [
  {
    id: "comment-1",
    cat_id: "1",
    user_id: "u1",
    content: "这只猫猫好可爱啊！",
    parent_id: null,
    created_at: "2026-01-18T10:30:00Z",
    updated_at: "2026-01-18T10:30:00Z",
    user: {
      id: "u1",
      name: "猫猫爱好者",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u1",
      university_id: "",
      campus_id: "",
      email: "",
      is_admin: false,
      is_active: false,
      created_at: "",
      updated_at: "",
    },
    is_liked: false,
    likes_count: 0,
  },
  {
    id: "comment-2",
    cat_id: "1",
    user_id: "u2",
    content: "对呀，经常在食堂门口看到它",
    parent_id: "comment-1",
    created_at: "2026-01-18T11:00:00Z",
    updated_at: "2026-01-18T11:00:00Z",
    user: {
      id: "u2",
      name: "铲屎官小王",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u2",
      university_id: "",
      campus_id: "",
      email: "",
      is_admin: false,
      is_active: false,
      created_at: "",
      updated_at: "",
    },
    is_liked: false,
    likes_count: 0,
  },
  {
    id: "comment-3",
    cat_id: "1",
    user_id: "u3",
    content: "有人知道它叫什么名字吗？",
    parent_id: null,
    created_at: "2026-01-18T12:00:00Z",
    updated_at: "2026-01-18T12:00:00Z",
    user: {
      id: "u3",
      name: "爱猫人士",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u3",
      university_id: "",
      campus_id: "",
      email: "",
      is_admin: false,
      is_active: false,
      created_at: "",
      updated_at: "",
    },
    is_liked: false,
    likes_count: 0,
  },
] as const;

const getCampusesByUniversityId = (universityId: string) => {
  return MOCK_CAMPUSES.filter((c) => c.university_id === universityId);
};

// 统一在文件末尾具名导出
export {
  MOCK_CATS,
  MOCK_UNIVERSITIES,
  MOCK_CAMPUSES,
  MOCK_COMMENTS,
  getCampusesByUniversityId,
};
