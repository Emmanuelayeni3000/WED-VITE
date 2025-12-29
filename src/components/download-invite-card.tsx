'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import { toast } from 'sonner';
import { useBranding } from './providers/theme-provider';

interface DownloadInviteCardProps {
  cardElementId: string;
  inviteTitle: string;
}

const DownloadInviteCard: React.FC<DownloadInviteCardProps> = ({ 
  cardElementId, 
  inviteTitle 
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const { colors } = useBranding();

  const downloadAsImage = async () => {
    try {
      setIsDownloading(true);
      
      const element = document.getElementById(cardElementId);
      if (!element) {
        toast.error('Unable to find invitation card');
        return;
      }

      // Hide buttons before capturing
      const buttons = element.querySelectorAll('button, .download-exclude');
      buttons.forEach((btn) => {
        (btn as HTMLElement).style.display = 'none';
      });

      // Configure html2canvas options with fixed width for consistent output
      const FIXED_CARD_WIDTH = 800; // Fixed width for consistent layout across all devices
      
      const canvas = await html2canvas(element, {
        backgroundColor: colors.background || '#ffffff',
        scale: 2, // Higher quality
        useCORS: true,
        allowTaint: true,
        width: FIXED_CARD_WIDTH,
        scrollX: 0,
        scrollY: 0,
        ignoreElements: (element) => {
          // Skip elements that might cause color parsing issues
          return element.tagName === 'SCRIPT' || element.tagName === 'STYLE';
        },
        onclone: (clonedDoc) => {
          // Keep inline styles, but disable external styles that may inject oklab/oklch
          clonedDoc.querySelectorAll('link[rel="stylesheet"]').forEach((node) => node.remove());
          // Preserve inline <style> under the card if any, remove global ones
          clonedDoc.querySelectorAll('style').forEach((styleEl) => {
            // Remove style tags not inside the card subtree
            if (!styleEl.closest(`#${cardElementId}`)) styleEl.remove();
          });

          // Sanitize styles within the invitation card subtree only
          const clonedElement = clonedDoc.getElementById(cardElementId);
          if (!clonedElement) return;

          const nodes: HTMLElement[] = [clonedElement, ...Array.from(clonedElement.querySelectorAll<HTMLElement>('*'))];

          const colorProps = [
            'color', 'background-color', 'border-color',
            'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
            'box-shadow', 'text-shadow'
          ] as const;

          nodes.forEach((el) => {
            const computed = window.getComputedStyle(el);

            colorProps.forEach((prop) => {
              const val = computed.getPropertyValue(prop as unknown as string) || '';
              if (/oklab|oklch|\blch\(|\blab\(/i.test(val)) {
                // Apply safe theme fallbacks using active branding
                switch (prop) {
                  case 'color':
                    el.style.setProperty(prop, colors.primary, 'important'); 
                    break;
                  case 'background-color':
                    el.style.setProperty(prop, colors.background, 'important'); 
                    break;
                  case 'border-color':
                  case 'border-top-color':
                  case 'border-right-color':
                  case 'border-bottom-color':
                  case 'border-left-color':
                    el.style.setProperty(prop, colors.secondary, 'important'); 
                    break;
                  default:
                    el.style.setProperty(prop, 'none', 'important');
                }
              }
            });
          });

          // === FIXED WIDTH LAYOUT FOR CONSISTENT OUTPUT ===
          // Force fixed width to ensure same layout on mobile/tablet/desktop
          const cardWidth = FIXED_CARD_WIDTH; // 800px
          clonedElement.style.width = `${cardWidth}px`;
          clonedElement.style.maxWidth = `${cardWidth}px`;
          clonedElement.style.minWidth = `${cardWidth}px`;
          
          // Enhanced card styling for premium download appearance
          clonedElement.style.padding = '80px 60px'; // Generous padding
          // Use branding background
          clonedElement.style.background = colors.background; 
          // Add subtle gradient if background is white/light for depth
          if (colors.background.toLowerCase() === '#ffffff' || colors.background.toLowerCase() === '#f5f0e6') {
             clonedElement.style.background = `linear-gradient(180deg, ${colors.background} 0%, #FFFFFF 100%)`;
          }
          
          // Premium borders and shadows
          clonedElement.style.boxShadow = 'none'; // Clear web shadows
          clonedElement.style.borderRadius = '0'; // Clean edges for image
          
          // Use a border container simulation for that "card" look if desired, 
          // but for the image itself, a clean background is often better. 
          // Let's add an inner border using an overlay div if needed, or just keep it clean.
          
          clonedElement.style.display = 'flex';
          clonedElement.style.flexDirection = 'column';
          clonedElement.style.alignItems = 'center';
          clonedElement.style.justifyContent = 'center';
          clonedElement.style.textAlign = 'center';
          clonedElement.style.position = 'relative';
          clonedElement.style.boxSizing = 'border-box';

          // Add a decorative "inner frame"
          const innerFrame = clonedDoc.createElement('div');
          innerFrame.style.cssText = `
            position: absolute;
            inset: 20px;
            border: 1px solid ${colors.secondary}40;
            pointer-events: none;
            z-index: 0;
          `;
          clonedElement.insertBefore(innerFrame, clonedElement.firstChild);

          // === NORMALIZE ALL TEXT AND ALIGNMENT ===
          // Reset all text alignment to center for the image version
          clonedElement.querySelectorAll('*').forEach((el) => {
             const e = el as HTMLElement;
             e.style.textAlign = 'center';
          });
          
          // Fix flex alignments
          clonedElement.querySelectorAll('.flex').forEach((el) => {
             const e = el as HTMLElement;
             if (e.classList.contains('justify-start') || e.classList.contains('items-start')) {
                e.style.justifyContent = 'center';
                e.style.alignItems = 'center';
                e.style.flexDirection = 'column'; // Stack icons and text
             }
          });

          // === FIX TYPOGRAPHY FOR CONSISTENT SIZING ===
          // Introduction
          const introP = clonedElement.querySelector('p:first-of-type');
           if (introP) {
            (introP as HTMLElement).style.fontSize = '20px';
            (introP as HTMLElement).style.marginBottom = '8px';
            (introP as HTMLElement).style.color = colors.text;
             (introP as HTMLElement).style.position = 'relative';
             (introP as HTMLElement).style.zIndex = '1';
          }

          // Main Title (Guest Name)
          const mainTitle = clonedElement.querySelector('h1');
          if (mainTitle) {
            (mainTitle as HTMLElement).style.fontSize = '56px';
            (mainTitle as HTMLElement).style.lineHeight = '1.2';
            (mainTitle as HTMLElement).style.marginBottom = '16px';
            (mainTitle as HTMLElement).style.color = colors.secondary;
             (mainTitle as HTMLElement).style.position = 'relative';
             (mainTitle as HTMLElement).style.zIndex = '1';
          }
          
          // Event Title
          const eventTitle = clonedElement.querySelector('h2');
          if (eventTitle) {
            (eventTitle as HTMLElement).style.fontSize = '64px'; // Larger for impact
            (eventTitle as HTMLElement).style.lineHeight = '1.1';
            (eventTitle as HTMLElement).style.marginTop = '24px';
            (eventTitle as HTMLElement).style.marginBottom = '16px';
            (eventTitle as HTMLElement).style.color = colors.secondary;
             (eventTitle as HTMLElement).style.position = 'relative';
             (eventTitle as HTMLElement).style.zIndex = '1';
          }

           // Hashtag
          const hashtag = clonedElement.querySelector('span.inline-block');
           if (hashtag) {
             (hashtag as HTMLElement).style.background = 'transparent';
             (hashtag as HTMLElement).style.border = 'none';
             (hashtag as HTMLElement).style.fontSize = '20px';
             (hashtag as HTMLElement).style.color = colors.secondary;
             (hashtag as HTMLElement).style.marginTop = '8px';
              (hashtag as HTMLElement).style.position = 'relative';
              (hashtag as HTMLElement).style.zIndex = '1';
           }

          // === FORCE CONSISTENT GRID LAYOUT ===
          const eventDetailsGrid = clonedElement.querySelector('.grid');
          if (eventDetailsGrid) {
            const gridEl = eventDetailsGrid as HTMLElement;
            // Totally override the grid classes to be a flex row for the image
            gridEl.className = ''; 
            gridEl.style.display = 'flex';
            gridEl.style.flexDirection = 'row';
            gridEl.style.justifyContent = 'center';
            gridEl.style.gap = '40px';
            gridEl.style.margin = '48px auto';
            gridEl.style.width = '100%';
            gridEl.style.position = 'relative';
             gridEl.style.zIndex = '1';
            
            // Style individual detail items (Date, Location, Time)
            const detailItems = gridEl.children;
            Array.from(detailItems).forEach((item) => {
              const detail = item as HTMLElement;
              detail.style.display = 'flex';
              detail.style.flexDirection = 'column';
              detail.style.alignItems = 'center';
              detail.style.justifyContent = 'center';
              detail.style.background = 'transparent'; // No background boxes for cleaner look
              detail.style.padding = '0';
              detail.style.minWidth = '120px';
              
              const icon = detail.querySelector('svg');
              if (icon) {
                 icon.style.width = '32px';
                 icon.style.height = '32px';
                 icon.style.marginBottom = '12px';
                 icon.style.color = colors.primary;
              }
              
              const textContainer = detail.lastElementChild as HTMLElement;
              if (textContainer) {
                 const label = textContainer.firstElementChild as HTMLElement;
                 const value = textContainer.lastElementChild as HTMLElement;
                 
                 if (label) {
                    label.style.fontSize = '12px';
                    label.style.textTransform = 'uppercase';
                    label.style.letterSpacing = '1px';
                    label.style.marginBottom = '4px';
                    label.style.color = colors.text;
                    label.style.opacity = '0.7';
                 }
                 
                 if (value) {
                    value.style.fontSize = '18px';
                    value.style.fontWeight = '600';
                    value.style.color = colors.primary;
                 }
              }
            });
          }

          // === STYLE DRESS CODE SECTION ===
          const dressCodeContainer = clonedElement.querySelector('.bg-champagne\\/30');
          if (dressCodeContainer) {
             const dc = dressCodeContainer as HTMLElement;
             dc.style.background = 'transparent'; // Remove box
             dc.style.border = 'none';
             dc.style.margin = '32px auto';
             dc.style.padding = '0';
             dc.style.position = 'relative'; 
             dc.style.zIndex = '1';
             dc.style.display = 'flex';
             dc.style.flexDirection = 'column';
             dc.style.alignItems = 'center';

             // Icon
             const dcIcon = dc.querySelector('span:first-child');
             if (dcIcon) {
                (dcIcon as HTMLElement).style.fontSize = '24px';
                (dcIcon as HTMLElement).style.marginBottom = '8px';
                (dcIcon as HTMLElement).style.display = 'block';
             }
             
             // "Dress Code Colour" label
             const dcLabel = dc.querySelector('p:nth-child(2)');
             if (dcLabel) {
                 (dcLabel as HTMLElement).style.fontSize = '12px';
                 (dcLabel as HTMLElement).style.textTransform = 'uppercase';
                 (dcLabel as HTMLElement).style.letterSpacing = '1px';
                 (dcLabel as HTMLElement).style.color = colors.text;
                 (dcLabel as HTMLElement).style.opacity = '0.7';
                 (dcLabel as HTMLElement).style.marginBottom = '4px';
             }

             // Dress code value
             const dcValue = dc.querySelector('p:last-child');
             if (dcValue) {
                (dcValue as HTMLElement).style.fontSize = '18px';
                (dcValue as HTMLElement).style.fontWeight = '700'; // Bold
                (dcValue as HTMLElement).style.color = colors.secondary; // Darker
                (dcValue as HTMLElement).style.textAlign = 'center';
             }
          }

          // === STYLE TABLE ASSIGNMENT SECTION ===
          // Find the table section (it might be identified by bg-linear-to-r in the original, or just by content)
          // We look for the "Your Table" text to be sure
          // === STYLE TABLE ASSIGNMENT SECTION ===
          // Find the table section (it might be identified by bg-linear-to-r in the original, or just by content)
          // Look for "Your Table" text
          const tableHeaders = Array.from(clonedElement.querySelectorAll('h3, p')).filter(el => el.textContent?.includes('Your Table') || el.textContent?.includes('YOUR TABLE'));
          if (tableHeaders.length > 0) {
              const tableHeaderLabel = tableHeaders[0] as HTMLElement;
              // Traverse up to find the main wrapper container (bg-linear-to-r OR text-center wrapper)
              // In the page, it's: div.bg-linear-to-r... > div > p (Your Table)
              // We need the bg-linear-to-r one.
              let tableContainer = tableHeaderLabel.parentElement;
              // Go up until we hit the cloned element or find a container with border/background classes
              let steps = 0;
              while (tableContainer && tableContainer !== clonedElement && steps < 4) {
                 if (tableContainer.className.includes('bg-linear-to-r') || tableContainer.className.includes('border')) {
                    break;
                 }
                 tableContainer = tableContainer.parentElement;
                 steps++;
              }

              if (tableContainer && tableContainer !== clonedElement) {
                 // Reset styles for the container to be the "card"
                 tableContainer.className = ''; 
                 tableContainer.style.background = '#FFFFFF';
                 tableContainer.style.border = `1px solid ${colors.secondary}40`;
                 tableContainer.style.borderRadius = '12px';
                 tableContainer.style.padding = '24px 48px';
                 tableContainer.style.margin = '40px auto';
                 tableContainer.style.width = 'auto'; 
                 tableContainer.style.display = 'flex'; // Use flex for easy centering
                 tableContainer.style.flexDirection = 'column';
                 tableContainer.style.alignItems = 'center';
                 tableContainer.style.justifyContent = 'center';
                 tableContainer.style.minWidth = '240px';
                 tableContainer.style.boxShadow = `0 10px 30px ${colors.primary}10`;
                 tableContainer.style.position = 'relative';
                 tableContainer.style.zIndex = '1';

                 // Fix the inner flex rows (Icon + Label row)
                 const iconRow = tableContainer.querySelector('div.flex') || tableContainer.firstElementChild;
                 if (iconRow) {
                     (iconRow as HTMLElement).style.display = 'flex';
                     (iconRow as HTMLElement).style.flexDirection = 'column'; // Stack vertically: Icon top, Label bottom
                     (iconRow as HTMLElement).style.gap = '8px';
                     (iconRow as HTMLElement).style.marginBottom = '16px';
                     (iconRow as HTMLElement).style.alignItems = 'center';
                     (iconRow as HTMLElement).style.justifyContent = 'center';
                 }

                 // Icon style
                 const usersIcon = tableContainer.querySelector('svg');
                 if (usersIcon) {
                    (usersIcon as unknown as HTMLElement).style.width = '24px';
                    (usersIcon as unknown as HTMLElement).style.height = '24px';
                    (usersIcon as unknown as HTMLElement).style.color = colors.secondary;
                 }

                 // "Your Table" label
                 if (tableHeaderLabel) {
                    tableHeaderLabel.style.fontSize = '14px';
                    tableHeaderLabel.style.textTransform = 'uppercase';
                    tableHeaderLabel.style.letterSpacing = '2px';
                    tableHeaderLabel.style.color = colors.text;
                    tableHeaderLabel.style.fontWeight = '500';
                    tableHeaderLabel.style.margin = '0';
                    tableHeaderLabel.style.textAlign = 'center';
                 }

                 // Table Value (Number/Name)
                 // The number is wrapped in: div.bg-brand-bg...
                 const numberWrapper = tableContainer.querySelector('div[class*="bg-"]');
                 if (numberWrapper) {
                     const nw = numberWrapper as HTMLElement;
                     nw.style.background = 'transparent';
                     nw.style.border = 'none';
                     nw.style.boxShadow = 'none';
                     nw.style.padding = '0';
                     
                     const val = nw.querySelector('p');
                     if (val) {
                        val.style.fontSize = '56px';
                        val.style.fontWeight = '700';
                        val.style.color = colors.secondary;
                        val.style.fontFamily = 'serif';
                        val.style.lineHeight = '1';
                     }
                 }
                 
                 // "Family" / Group
                 const familyLabel = tableContainer.querySelector('.text-slate-gray');
                 if (familyLabel) {
                    (familyLabel as HTMLElement).style.marginTop = '8px';
                    (familyLabel as HTMLElement).style.fontSize = '16px';
                    (familyLabel as HTMLElement).style.fontStyle = 'italic';
                 }
              }
          }

          // === STYLE QR CODE SECTION ===
          // Start looking for the QR code container specifically
          const qrCodeCanvas = clonedElement.querySelector('canvas');
          let qrContainer = qrCodeCanvas?.closest('.bg-white') as HTMLElement;
          
          if (!qrContainer && qrCodeCanvas) {
             qrContainer = qrCodeCanvas.parentElement as HTMLElement;
          }

          if (qrContainer) {
            qrContainer.className = '';
            qrContainer.style.padding = '24px';
            qrContainer.style.background = '#FFFFFF';
            qrContainer.style.borderRadius = '16px';
            qrContainer.style.boxShadow = `0 4px 20px ${colors.primary}15`;
            qrContainer.style.margin = '40px auto 20px auto';
            qrContainer.style.display = 'inline-block';
            qrContainer.style.position = 'relative';
            qrContainer.style.zIndex = '1';
          }
          
          // "Scan this code..." text
          const scanText = Array.from(clonedElement.querySelectorAll('p')).find(p => p.textContent?.includes('Scan this code'));
          if (scanText) {
             (scanText as HTMLElement).style.fontSize = '14px';
             (scanText as HTMLElement).style.color = colors.text;
             (scanText as HTMLElement).style.opacity = '0.6';
             (scanText as HTMLElement).style.marginTop = '16px';
             (scanText as HTMLElement).style.position = 'relative';
             (scanText as HTMLElement).style.zIndex = '1';
          }

          // === HIDE BUTTONS AND DOWNLOAD-EXCLUDED ELEMENTS ===
          clonedElement.querySelectorAll('button, .download-exclude').forEach((el) => {
            (el as HTMLElement).style.display = 'none';
          });

          // === STYLE FOOTER ===
          const footer = clonedElement.querySelector('.border-t');
          if (footer) {
             // We can just hide the footer border for the image, looks cleaner
             (footer as HTMLElement).style.border = 'none';
             (footer as HTMLElement).style.marginTop = '32px';
             (footer as HTMLElement).style.color = colors.text;
             (footer as HTMLElement).style.position = 'relative';
             (footer as HTMLElement).style.zIndex = '1';
          }
        },
      });

      // Restore buttons after capturing
      buttons.forEach((btn) => {
        (btn as HTMLElement).style.display = '';
      });

      // Convert canvas to blob and download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `${inviteTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_invitation.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
          
          toast.success('Invitation card downloaded successfully!');
        } else {
          toast.error('Failed to generate download');
        }
      }, 'image/png');

    } catch (error) {
      console.error('Error downloading invitation:', error);
      toast.error('Failed to download invitation card');
      
      // Restore buttons in case of error
      const element = document.getElementById(cardElementId);
      if (element) {
        const buttons = element.querySelectorAll('button, .download-exclude');
        buttons.forEach((btn) => {
          (btn as HTMLElement).style.display = '';
        });
      }
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Button
      onClick={downloadAsImage}
      disabled={isDownloading}
      variant="outline"
      className="flex items-center gap-2 btn-outline-gold"
    >
      {isDownloading ? (
        <>
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
          Preparing...
        </>
      ) : (
        <>
          <Download className="h-4 w-4" />
          Download Invite
        </>
      )}
    </Button>
  );
};

export default DownloadInviteCard;