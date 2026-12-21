import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { additionalExperience, experience, profile } from '@/content/profile';

export const runtime = 'nodejs';

export async function GET() {
  const document = await PDFDocument.create();
  document.setTitle(`${profile.name} — Resume`);
  document.setAuthor(profile.name);
  const regular = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  let page = document.addPage([612, 792]);
  let y = 742;
  const line = (text: string, size = 10, heading = false) => {
    const font = heading ? bold : regular;
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (current && font.widthOfTextAtSize(next, size) > 512) {
        lines.push(current);
        current = word;
      } else current = next;
    }
    if (current) lines.push(current);
    for (const text of lines) {
      if (y < 50) { page = document.addPage([612, 792]); y = 742; }
      page.drawText(text, { x: 50, y, size, font, color: rgb(.13, .17, .13) });
      y -= size * 1.45;
    }
    y -= 5;
  };
  const date = (value: string) => value === 'Present' ? value : new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}-01`));
  line(profile.name, 24, true);
  line(profile.headline, 12);
  line('porteriverson.com');
  line('Summary', 13, true);
  line(profile.summary);
  line('Experience', 13, true);
  for (const role of experience) {
    line(`${role.title} | ${role.organization}`, 11, true);
    line(`${date(role.start)} – ${date(role.endAsPublished)}`);
    role.highlights.forEach(text => line(`• ${text}`));
  }
  line('Education', 13, true);
  for (const item of profile.education) {
    line(item.degree, 11, true);
    line(`${item.institution} | ${date(item.start)} – ${date(item.expectedGraduation)} (expected)`);
  }
  line('Skills', 13, true);
  for (const [category, skills] of Object.entries(profile.skills)) line(`${category}: ${skills.join(', ')}`);
  line('Additional Experience', 13, true);
  for (const group of additionalExperience) {
    line(group.title, 11, true);
    group.items.forEach(text => line(`• ${text}`));
  }
  return new Response(new Uint8Array(await document.save()), { headers: {
    'Content-Type': 'application/pdf',
    'Content-Disposition': 'attachment; filename="Porter_Iverson_Resume.pdf"',
  } });
}
