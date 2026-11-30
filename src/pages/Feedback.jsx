import { MessageCircleText } from "lucide-react";
import Card from "../components/ui/Card";
import PageHeader from "../components/ui/PageHeader";
import { EmptyState } from "../components/ui/StateMessage";

export default function Feedback() {
  return (
    <>
      <PageHeader title="Feedbacks" description="What people tell you about Yappa." />
      <Card>
        <EmptyState
          icon={MessageCircleText}
          title="Feedback is coming soon"
          description="The server does not collect feedback yet. Submissions will be listed here once it does."
        />
      </Card>
    </>
  );
}
