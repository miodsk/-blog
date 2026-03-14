// ===== 基础实体 =====

export interface Profile {
    id: string;           // UUID, 对应 auth.users.id
    full_name: string;
    image: string;
    country: string;
    role: string;
    biography: string;
    job_title: string;
}

export interface Category {
    id: number;           // SERIAL
    title: string;
    thumbnail: string;
    slug: string;
}

// ===== 文章 =====

export interface Article {
    id: number;           // SERIAL
    title: string;
    content: string;
    slug: string;
    thumbnail: string;
    category_id: number;  // 外键 → category.id
    profile_id: string;   // 外键 → profile.id (UUID)
    views: number;
    read_time: number;
    date_created: string;
}

// 带关联数据的文章（用于展示）
export interface ArticleWithRelations extends Article {
    profile: Pick<Profile, 'full_name' | 'image'>;
    category: Pick<Category, 'title' | 'slug' | 'thumbnail'>;
}

// ===== 互动 =====

export interface Comment {
    id: number;
    profile_id: string;
    article_id: number;
    comment: string;
    date_created: string;
    // 关联查询时带上
    profile?: Pick<Profile, 'full_name' | 'image'>;
}

export interface Like {
    id: number;
    profile_id: string;
    article_id: number;
    date_created: string;
}

export interface Bookmark {
    id: number;
    profile_id: string;
    article_id: number;
    date_created: string;
}

// ===== 通知 =====

export interface Notification {
    id: number;
    receiver_id: string;
    sender_id: string;
    article_id: number;
    message: string;
    type: 'comment' | 'like';
    is_read: boolean;
    date_created: string;
}

// ===== UI 辅助 =====

export interface Stat {
    title: string;
    value: number;
    icon: string;
    text: string;
    bg: string;
}
