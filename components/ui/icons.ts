"use client";

// @ant-design/icons isn't marked "use client", so Server Components can't import it
// directly. Re-export the icons they need from this client boundary instead.
export {
  CalendarOutlined,
  CommentOutlined,
  EnvironmentOutlined,
  EyeOutlined,
  PhoneOutlined,
  PlusOutlined,
} from "@ant-design/icons";
