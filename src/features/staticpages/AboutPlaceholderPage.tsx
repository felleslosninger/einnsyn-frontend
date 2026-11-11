import { Paragraph } from '@digdir/designsystemet-react';

export default function AboutPlaceholderPage({ text }: { text: string }) {
  return (
    <div className="container-wrapper main-content">
      <div className="container-pre collapsible" />
      <div className="container">
        <Paragraph>{text}</Paragraph>
      </div>
      <div className="container-post" />
    </div>
  );
}
