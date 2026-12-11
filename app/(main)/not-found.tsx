import { Result } from "antd";
import { LinkButton } from "@/components/ui/link-button";

export default function NotFound() {
  return (
    <Result
      status="404"
      title="Not found"
      subTitle="This ad may have been removed by the seller."
      extra={
        <LinkButton href="/" type="primary">
          Back to home
        </LinkButton>
      }
    />
  );
}
