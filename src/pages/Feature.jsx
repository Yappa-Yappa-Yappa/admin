import { Settings2 } from "lucide-react";
import Card from "../components/ui/Card";
import PageHeader from "../components/ui/PageHeader";
import { EmptyState } from "../components/ui/StateMessage";

export default function Features() {
  return (
    <>
      <PageHeader title="Features" description="Turn parts of Yappa on or off." />
      <Card>
        <EmptyState
          icon={Settings2}
          title="Feature flags are coming soon"
          description="The server has no feature-flag support yet. Once it does, toggles will show up here."
        />
      </Card>
    </>
  );
}
