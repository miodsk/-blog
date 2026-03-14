import {clsx, type ClassValue} from "clsx"
import {twMerge} from "tailwind-merge"
import {UseFormSetError, FieldValues, Path} from "react-hook-form";

/**
 * 将 Server Action 的错误映射到 React Hook Form
 * @param result Server Action 返回的结果对象
 * @param setError RHF 的 setError 方法
 */
export function handleServerErrors<T extends FieldValues>(
    result: { fieldErrors?: Partial<Record<keyof T, string[]>> | null },
    setError: UseFormSetError<T>
) {
    // 1. 检查是否有字段错误
    if (!result.fieldErrors) return;

    // 2. 遍历错误对象
    Object.entries(result.fieldErrors).forEach(([name, messages]) => {
        if (messages && messages.length > 0) {
            // 3. 使用 setError 手动设置错误
            setError(name as Path<T>, {
                type: "server",     // 标记为服务端错误
                message: messages[0] // 取多条错误中的第一条展示
            });
        }
    });
}

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export const formatDate = (dateString: string, locale: string = 'zh-CN'): string => {
    const date = new Date(dateString);

    return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(date);
};
