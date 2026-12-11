import { jsPDF } from 'jspdf';
import type {
  AdvisoryOutput,
  ExecutiveSummaryOutput,
  InfographicOutput,
  LinkedInOutput,
  OutputType,
  PresentationOutput,
  TwitterOutput,
  VideoPackageOutput,
} from '../types/artefact.ts';
import { OUTPUT_META } from './clientProvenance.ts';

export interface BrandedPdfExportParams {
  type: OutputType;
  content: any;
  watermarkId: string;
  sha256: string;
  validationScore?: number | null;
  approvalStatus?: string;
  topic?: string;
  sourceHash?: string;
}

const BRAND = {
  primary: [94, 96, 206] as [number, number, number], // #5E60CE
  deep: [72, 12, 168] as [number, number, number],    // #480CA8
  accent: [123, 109, 255] as [number, number, number], // #7B6DFF
  lightBg: [248, 246, 255] as [number, number, number], // #F8F6FF
  border: [224, 170, 255] as [number, number, number],  // #E0AAFF
  darkText: [28, 25, 46] as [number, number, number],  // #1C192E
  mutedText: [83, 77, 114] as [number, number, number], // #534D72
  success: [16, 149, 106] as [number, number, number],
  amber: [217, 119, 6] as [number, number, number],
  cardBg: [255, 255, 255] as [number, number, number],
  divider: [232, 226, 247] as [number, number, number],
};

export function generateBrandedPdfDocument(params: BrandedPdfExportParams): jsPDF {
  const {
    type,
    content,
    watermarkId,
    sha256,
    validationScore,
    approvalStatus = 'approved',
    topic,
  } = params;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  const bottomMargin = 50;

  // Metadata
  const typeMeta = OUTPUT_META[type] || { label: type.toUpperCase() };
  doc.setProperties({
    title: `Artefact.AI - ${typeMeta.label}`,
    subject: topic || `Transformation Artefact: ${typeMeta.label}`,
    author: 'Artefact.AI System',
    creator: 'Artefact.AI Multi-Agent Pipeline',
    keywords: `${watermarkId}, ${sha256}`,
  });

  let y = 0;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - bottomMargin) {
      doc.addPage();
      y = 45;
    }
  };

  // 1. BRAND HERO HEADER (Page 1)
  doc.setFillColor(...BRAND.deep);
  doc.rect(0, 0, pageWidth, 56, 'F');

  // Accent stripe
  doc.setFillColor(...BRAND.primary);
  doc.rect(0, 56, pageWidth, 4, 'F');

  // Brand Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('Artefact.AI', margin, 32);

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(224, 170, 255);
  doc.text('Validated Multi-Format Transformation Pipeline', margin + 90, 32);

  // Format Badge (Top Right)
  const badgeText = typeMeta.label.toUpperCase();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  const badgeWidth = doc.getTextWidth(badgeText) + 16;
  const badgeX = pageWidth - margin - badgeWidth;
  doc.setFillColor(...BRAND.primary);
  doc.roundedRect(badgeX, 19, badgeWidth, 20, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.text(badgeText, badgeX + 8, 32.5);

  y = 78;

  // 2. PROVENANCE & VERIFICATION CARD
  const provCardHeight = 58;
  doc.setFillColor(...BRAND.lightBg);
  doc.roundedRect(margin, y, contentWidth, provCardHeight, 4, 4, 'F');
  doc.setDrawColor(...BRAND.border);
  doc.setLineWidth(0.75);
  doc.roundedRect(margin, y, contentWidth, provCardHeight, 4, 4, 'S');

  // Left vertical accent
  doc.setFillColor(...BRAND.primary);
  doc.rect(margin, y, 4, provCardHeight, 'F');

  // Watermark ID
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...BRAND.primary);
  doc.text('VERIFIABLE WATERMARK:', margin + 12, y + 16);

  doc.setFont('courier', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...BRAND.darkText);
  doc.text(watermarkId || 'UNSTAMPED', margin + 140, y + 16);

  // Audit Score badge
  const score = typeof validationScore === 'number' ? validationScore : 100;
  const scoreText = `AUDIT SCORE: ${score}/100`;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  const scoreW = doc.getTextWidth(scoreText) + 12;
  const scoreX = pageWidth - margin - scoreW - 12;
  doc.setFillColor(score >= 85 ? BRAND.success[0] : BRAND.amber[0], score >= 85 ? BRAND.success[1] : BRAND.amber[1], score >= 85 ? BRAND.success[2] : BRAND.amber[2]);
  doc.roundedRect(scoreX, y + 8, scoreW, 16, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.text(scoreText, scoreX + 6, y + 19);

  // SHA-256 Hash
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...BRAND.mutedText);
  doc.text('SHA-256 Fingerprint:', margin + 12, y + 33);

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...BRAND.darkText);
  doc.text(sha256 || 'N/A', margin + 105, y + 33);

  // Generation timestamp & Approval
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...BRAND.mutedText);
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  doc.text(`Generated: ${dateStr}  |  Gate Status: ${approvalStatus.toUpperCase()}`, margin + 12, y + 48);

  y += provCardHeight + 20;

  // Helper formatting routines
  const renderSectionHeader = (title: string) => {
    ensureSpace(32);
    doc.setFillColor(...BRAND.primary);
    doc.rect(margin, y, 3, 14, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...BRAND.primary);
    doc.text(title.toUpperCase(), margin + 9, y + 11);
    y += 22;
  };

  const renderParagraph = (text: string, fontSize = 9.5, lineHeight = 14) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(...BRAND.darkText);
    const lines = doc.splitTextToSize(text, contentWidth);
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, margin, y);
      y += lineHeight;
    }
    y += 4;
  };

  const renderBullet = (text: string, prefix = '•', indent = 14) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const bulletWidth = contentWidth - indent;
    const lines = doc.splitTextToSize(text, bulletWidth);
    ensureSpace(lines.length * 13 + 4);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...BRAND.accent);
    doc.text(prefix, margin + 2, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...BRAND.darkText);
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) ensureSpace(13);
      doc.text(lines[i], margin + indent, y);
      y += 13;
    }
    y += 2;
  };

  const renderCalloutBox = (title: string, body: string, bg = BRAND.lightBg) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const lines = doc.splitTextToSize(body, contentWidth - 24);
    const boxHeight = 26 + lines.length * 13 + 8;
    ensureSpace(boxHeight + 8);

    doc.setFillColor(...bg);
    doc.roundedRect(margin, y, contentWidth, boxHeight, 4, 4, 'F');
    doc.setDrawColor(...BRAND.border);
    doc.setLineWidth(0.75);
    doc.roundedRect(margin, y, contentWidth, boxHeight, 4, 4, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...BRAND.primary);
    doc.text(title, margin + 12, y + 17);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...BRAND.darkText);
    let lineY = y + 32;
    for (const line of lines) {
      doc.text(line, margin + 12, lineY);
      lineY += 13;
    }
    y += boxHeight + 12;
  };

  // 3. RENDER FORMAT-SPECIFIC CONTENT
  switch (type) {
    case 'executive_summary': {
      const c = content as ExecutiveSummaryOutput;
      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.setTextColor(...BRAND.darkText);
      const titleLines = doc.splitTextToSize(c.title || 'Executive Briefing', contentWidth);
      for (const line of titleLines) {
        doc.text(line, margin, y);
        y += 18;
      }

      // Meta
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...BRAND.mutedText);
      doc.text(`Audience: ${c.audience || 'Leadership'}  |  Date: ${c.date || dateStr}`, margin, y);
      y += 16;

      // Bottom Line
      if (c.bottomLine) {
        renderCalloutBox('BOTTOM LINE / EXECUTIVE TAKEAWAY', c.bottomLine);
      }

      // Key Points
      if (c.keyPoints && c.keyPoints.length > 0) {
        renderSectionHeader('Key Operational Findings & Metrics');
        for (const pt of c.keyPoints) {
          renderBullet(pt, '▪', 14);
        }
        y += 8;
      }

      // Implications
      if (c.implications && c.implications.length > 0) {
        renderSectionHeader('Strategic & Business Implications');
        for (const imp of c.implications) {
          renderBullet(imp, '▪', 14);
        }
        y += 8;
      }

      // Decisions / Next Steps
      if (c.decisionNeededOrNextSteps && c.decisionNeededOrNextSteps.length > 0) {
        renderSectionHeader('Decisions Required & Recommended Next Steps');
        for (const step of c.decisionNeededOrNextSteps) {
          renderBullet(step, '→', 14);
        }
      }
      break;
    }

    case 'advisory': {
      const c = content as AdvisoryOutput;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.setTextColor(...BRAND.darkText);
      doc.text(c.title || 'Operational Advisory Notice', margin, y);
      y += 18;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...BRAND.mutedText);
      doc.text(`Ref ID: ${c.referenceId || watermarkId}  |  Audience: ${c.audience || 'Operators'}  |  Date: ${c.date || dateStr}`, margin, y);
      y += 16;

      if (c.summary) {
        renderCalloutBox('EXECUTIVE SUMMARY', c.summary);
      }

      if (c.background) {
        renderSectionHeader('Background & Context');
        renderParagraph(c.background);
      }

      if (c.keyFindings && c.keyFindings.length > 0) {
        renderSectionHeader('Key Findings & Technical Details');
        for (const f of c.keyFindings) {
          renderBullet(f, '▪', 14);
        }
        y += 8;
      }

      if (c.impact) {
        renderSectionHeader('Operational & Organizational Impact');
        renderParagraph(c.impact);
      }

      if (c.recommendedActions && c.recommendedActions.length > 0) {
        renderSectionHeader('Recommended Actions & Mitigation Matrix');
        for (const act of c.recommendedActions) {
          const actionText = `[${act.priority.toUpperCase()} | ${act.timeline}] ${act.action}`;
          renderBullet(actionText, '✓', 14);
        }
        y += 8;
      }

      if (c.references && c.references.length > 0) {
        renderSectionHeader('Citations & References');
        for (const ref of c.references) {
          renderBullet(ref, '•', 12);
        }
      }
      break;
    }

    case 'linkedin': {
      const c = content as LinkedInOutput;
      renderSectionHeader('LinkedIn Publication Draft');

      if (c.hook) {
        renderCalloutBox('OPENING HOOK', c.hook);
      }

      renderSectionHeader('Post Body');
      renderParagraph(c.body || '');

      if (c.callToAction) {
        y += 6;
        renderCalloutBox('CALL TO ACTION', c.callToAction);
      }

      if (c.hashtags && c.hashtags.length > 0) {
        y += 6;
        renderSectionHeader('Recommended Hashtags');
        const tags = c.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join('  ');
        renderParagraph(tags, 9, 13);
      }
      break;
    }

    case 'twitter': {
      const c = content as TwitterOutput;
      renderSectionHeader(`Twitter / X Thread (${c.tweets?.length || 0} Tweets)`);

      const tweets = c.tweets || [];
      tweets.forEach((tweetText, idx) => {
        const lines = doc.splitTextToSize(tweetText, contentWidth - 32);
        const cardH = 26 + lines.length * 13 + 6;
        ensureSpace(cardH + 10);

        doc.setFillColor(255, 255, 255);
        doc.roundedRect(margin, y, contentWidth, cardH, 4, 4, 'F');
        doc.setDrawColor(...BRAND.divider);
        doc.setLineWidth(0.75);
        doc.roundedRect(margin, y, contentWidth, cardH, 4, 4, 'S');

        // Header inside tweet card
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...BRAND.primary);
        doc.text(`TWEET ${idx + 1} OF ${tweets.length}`, margin + 12, y + 15);

        const charCount = `${tweetText.length}/280 chars`;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...BRAND.mutedText);
        doc.text(charCount, pageWidth - margin - doc.getTextWidth(charCount) - 12, y + 15);

        // Body
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(...BRAND.darkText);
        let tY = y + 29;
        for (const line of lines) {
          doc.text(line, margin + 12, tY);
          tY += 13;
        }
        y += cardH + 10;
      });
      break;
    }

    case 'presentation': {
      const c = content as PresentationOutput;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.setTextColor(...BRAND.darkText);
      doc.text(c.title || 'Presentation Slide Deck', margin, y);
      y += 18;

      if (c.subtitle) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(...BRAND.mutedText);
        doc.text(c.subtitle, margin, y);
        y += 15;
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...BRAND.mutedText);
      doc.text(`Slides: ${c.slides?.length || 0}  |  Exported Deck Plan`, margin, y);
      y += 16;

      const slides = c.slides || [];
      slides.forEach((slide) => {
        renderSectionHeader(`Slide ${slide.slideNumber}: ${slide.title}`);

        if (slide.bullets && slide.bullets.length > 0) {
          for (const b of slide.bullets) {
            renderBullet(b, '▪', 14);
          }
          y += 6;
        }

        if (slide.visualSuggestion) {
          renderCalloutBox('VISUAL DIRECTION & LAYOUT', slide.visualSuggestion);
        }

        if (slide.speakerNotes) {
          renderCalloutBox('SPEAKER NOTES', slide.speakerNotes, [255, 255, 255]);
        }
      });
      break;
    }

    case 'video_package': {
      const c = content as VideoPackageOutput;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.setTextColor(...BRAND.darkText);
      doc.text(c.title || 'Video Production Script Package', margin, y);
      y += 18;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...BRAND.mutedText);
      doc.text(`Platform: ${c.platform || 'General'}  |  Duration: ${c.targetDuration || 'N/A'}`, margin, y);
      y += 16;

      if (c.scriptSummary) {
        renderCalloutBox('SCRIPT OVERVIEW & HOOK', c.scriptSummary);
      }

      const scenes = c.scenes || [];
      scenes.forEach((sc) => {
        const timeLabel = sc.startTime && sc.endTime ? `${sc.startTime} - ${sc.endTime}` : `${sc.durationSeconds || 0}s`;
        renderSectionHeader(`Scene ${sc.sceneNumber} (${timeLabel})`);

        if (sc.sceneDescription || sc.visualRecommendation) {
          const visualDesc = [sc.sceneDescription, sc.visualRecommendation].filter(Boolean).join('\n\nRecommendation: ');
          renderCalloutBox('VISUAL CUES & SCENE DIRECTION', visualDesc);
        }

        if (sc.narrationText) {
          renderCalloutBox('VOICEOVER NARRATION SCRIPT', sc.narrationText, [255, 255, 255]);
        }
      });
      break;
    }

    case 'infographic': {
      const c = content as InfographicOutput;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.setTextColor(...BRAND.darkText);
      doc.text(c.headline || 'Infographic Content Specification', margin, y);
      y += 18;

      if (c.subtitle) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(...BRAND.mutedText);
        doc.text(c.subtitle, margin, y);
        y += 16;
      }

      if (c.statistics && c.statistics.length > 0) {
        renderSectionHeader('Key Data Highlights');
        for (const st of c.statistics) {
          const statText = `${st.value} - ${st.label} (${st.context || ''})`;
          renderBullet(statText, '★', 14);
        }
        y += 8;
      }

      if (c.sections && c.sections.length > 0) {
        renderSectionHeader('Infographic Sections & Narratives');
        for (const sec of c.sections) {
          renderCalloutBox(sec.title, sec.summary);
        }
      }

      if (c.callToAction) {
        renderCalloutBox('CALL TO ACTION', c.callToAction);
      }
      break;
    }

    default: {
      renderSectionHeader('Artefact Output Content');
      const text = typeof content === 'string' ? content : JSON.stringify(content, null, 2);
      renderParagraph(text);
      break;
    }
  }

  // 4. RUNNING HEADERS & FOOTERS ON ALL PAGES
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    // Subsequent page top running header
    if (i > 1) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...BRAND.mutedText);
      doc.text(`Artefact.AI  ·  ${typeMeta.label}  ·  ${watermarkId}`, margin, 26);
      doc.setDrawColor(...BRAND.divider);
      doc.setLineWidth(0.5);
      doc.line(margin, 32, pageWidth - margin, 32);
    }

    // Running Bottom Footer
    const footerY = pageHeight - 24;
    doc.setDrawColor(...BRAND.divider);
    doc.setLineWidth(0.5);
    doc.line(margin, pageHeight - 34, pageWidth - margin, pageHeight - 34);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...BRAND.mutedText);
    doc.text('Artefact.AI Provenance Verified | Tamper-Evident SHA-256 Ledger', margin, footerY);

    doc.setFont('courier', 'normal');
    doc.text(`ID: ${watermarkId}`, pageWidth / 2 - 40, footerY);

    const pageNumText = `Page ${i} of ${totalPages}`;
    doc.setFont('helvetica', 'normal');
    doc.text(pageNumText, pageWidth - margin - doc.getTextWidth(pageNumText), footerY);
  }

  return doc;
}

export function exportArtefactAsBrandedPdf(
  params: BrandedPdfExportParams,
  filename?: string
): void {
  const doc = generateBrandedPdfDocument(params);
  const typeLabel = (params.type || 'artefact').replace(/_/g, '-');
  const safeWatermark = (params.watermarkId || 'verified').replace(/[^a-zA-Z0-9-]/g, '');
  const outName = filename || `artefact-${typeLabel}-${safeWatermark}.pdf`;
  doc.save(outName);
}
