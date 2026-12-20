import type { ServicesContent } from './cms-types';

export const defaultServicesContent: ServicesContent = {
  homeSectionVisible: true,
  homeSectionEyebrow: 'Complete IT Solutions Under One Roof',
  homeSectionTitle: 'Computer Repair, Sales & Service',
  homeSectionSubtitle:
    'Same-day diagnostics, genuine hardware upgrades, desktop & laptop sales, printers, CCTV security, and reliable on-site support in Nallasopara East.',
  homeCards: [
    {
      id: 'home-card-repair',
      title: 'COMPUTER REPAIR',
      subtitle: 'Diagnostics & Chip-to-Software Fixes',
      description:
        'Fast, reliable desktop and laptop repairs covering hardware faults, OS installation, virus removal, SSD/RAM upgrades, and safe data recovery.',
      items: [
        'Desktop Repair',
        'Laptop Repair',
        'Hardware Repair',
        'Software Installation',
        'Windows Installation',
        'Virus and Troubleshooting',
        'RAM, SSD and HDD Upgrade',
        'Data Backup and Recovery',
      ],
      iconKey: 'Wrench',
      accentFrom: '#1d4ed8',
      accentTo: '#06b6d4',
      viewButtonLabel: 'View Services',
      targetCategoryId: 'cat-laptop-desktop',
      whatsappButtonLabel: 'WhatsApp Enquiry',
      whatsappMessage:
        'Hello Klik Computer, I want to enquire about Computer & Laptop Repair services.',
      enabled: true,
      order: 1,
    },
    {
      id: 'home-card-sales',
      title: 'COMPUTER SALES',
      subtitle: 'Systems, Components & Accessories',
      description:
        'New and refurbished desktops, laptops, computer components, printers, monitors, and everyday accessories. Enquire for current stock and pricing.',
      items: [
        'Desktop Computers',
        'Laptops',
        'Refurbished Computers',
        'Computer Components',
        'Printers',
        'Computer Accessories',
      ],
      iconKey: 'ShoppingBag',
      accentFrom: '#4f46e5',
      accentTo: '#7c3aed',
      viewButtonLabel: 'View Services',
      targetCategoryId: 'cat-components',
      whatsappButtonLabel: 'WhatsApp Enquiry',
      whatsappMessage:
        'Hello Klik Computer, I want to enquire about Computer Sales and product availability.',
      enabled: true,
      order: 2,
    },
    {
      id: 'home-card-service',
      title: 'COMPUTER SERVICE',
      subtitle: 'On-Site Support, CCTV & Networking',
      description:
        'Complete home and office IT support including same-day on-site visits, CCTV setup, LAN & Wi-Fi networking, printer service, and annual maintenance.',
      items: [
        'On-site Computer Service',
        'CCTV Installation and Service',
        'Networking Setup',
        'Printer Service',
        'Router and Wi-Fi Setup',
        'Annual Maintenance Support',
      ],
      iconKey: 'ShieldCheck',
      accentFrom: '#0891b2',
      accentTo: '#2563eb',
      viewButtonLabel: 'View Services',
      targetCategoryId: 'cat-cctv',
      whatsappButtonLabel: 'WhatsApp Enquiry',
      whatsappMessage:
        'Hello Klik Computer, I want to enquire about On-Site Computer Service, CCTV, or Networking setup.',
      enabled: true,
      order: 3,
    },
  ],
  pageHeroTitle: 'Computer Repair, Sales & Service',
  pageHeroSubtitle: 'Complete IT Solutions Under One Roof',
  pageHeroDescription:
    'From laptop and desktop repairs to printer support, CCTV security systems, networking, accessories, and computer components — Klik Computer delivers dependable local service with transparent guidance.',
  pageHeroBannerImage: '/images/services-banner-ref.jpg',
  pageHeroBadgeText: 'Same Day On-Site Service Available',
  categoriesSectionTitle: 'Our Service & Product Categories',
  categoriesSectionSubtitle:
    'Browse our complete range of IT repair services, installation support, and technology hardware. For product items, please enquire for current availability.',
  categories: [
    {
      id: 'cat-laptop-desktop',
      code: 'A',
      title: 'Laptop & Desktop Services',
      subtitle: 'Repair, Assembly, Upgrades & OS Setup',
      description:
        'Expert hardware troubleshooting, custom PC assembly, performance upgrades, operating system installation, virus cleanup, and data backup solutions.',
      iconKey: 'Laptop',
      accentColor: '#1d4ed8',
      enabled: true,
      order: 1,
      items: [
        {
          id: 'srv-laptop-repair',
          name: 'Laptop Repair',
          description:
            'Diagnostics and repair for display, keyboard, battery, charging, hinge, and overheating issues.',
          kind: 'service',
          iconKey: 'Laptop',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Laptop Repair.',
          enabled: true,
          order: 1,
        },
        {
          id: 'srv-desktop-repair',
          name: 'Desktop Repair',
          description:
            'Complete desktop PC troubleshooting for power, boot, display, beep errors, and slow performance.',
          kind: 'service',
          iconKey: 'Monitor',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Desktop Repair.',
          enabled: true,
          order: 2,
        },
        {
          id: 'srv-pc-assembly',
          name: 'Computer Assembly',
          description:
            'Custom desktop PC builds tailored for office work, accounting, CAD/CAM design, and everyday use.',
          kind: 'service',
          iconKey: 'Cpu',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Computer Assembly.',
          enabled: true,
          order: 3,
        },
        {
          id: 'srv-mobo-troubleshooting',
          name: 'Motherboard Troubleshooting',
          description:
            'Fault finding for no-display, short-circuit, port failures, and BIOS configuration problems.',
          kind: 'service',
          iconKey: 'Settings',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Motherboard Troubleshooting.',
          enabled: true,
          order: 4,
        },
        {
          id: 'srv-hardware-upgrades',
          name: 'Hardware Upgrades',
          description:
            'System performance evaluation and component upgrades to extend the life of existing PCs and laptops.',
          kind: 'service',
          iconKey: 'Zap',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Hardware Upgrades.',
          enabled: true,
          order: 5,
        },
        {
          id: 'srv-ram-upgrade',
          name: 'RAM Upgrade',
          description:
            'Compatible memory expansion for smoother multitasking, accounting software, and design tools.',
          kind: 'service',
          iconKey: 'MemoryStick',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about RAM Upgrade.',
          enabled: true,
          order: 6,
        },
        {
          id: 'srv-ssd-hdd-install',
          name: 'SSD/HDD Installation',
          description:
            'Fast SSD boot upgrades and extra HDD storage installation with optional OS cloning and setup.',
          kind: 'service',
          iconKey: 'HardDrive',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about SSD/HDD Installation.',
          enabled: true,
          order: 7,
        },
        {
          id: 'srv-windows-install',
          name: 'Windows Installation',
          description:
            'Clean Windows setup with proper partitioning, drivers, essential updates, and security settings.',
          kind: 'service',
          iconKey: 'AppWindow',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Windows Installation.',
          enabled: true,
          order: 8,
        },
        {
          id: 'srv-software-install',
          name: 'Software Installation',
          description:
            'Installation and configuration of office tools, accounting apps, antivirus, and utility software.',
          kind: 'service',
          iconKey: 'Layers',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Software Installation.',
          enabled: true,
          order: 9,
        },
        {
          id: 'srv-virus-removal',
          name: 'Virus Removal',
          description:
            'Malware, adware, and popup removal along with browser cleanup and antivirus protection guidance.',
          kind: 'service',
          iconKey: 'ShieldCheck',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Virus Removal.',
          enabled: true,
          order: 10,
        },
        {
          id: 'srv-data-backup',
          name: 'Data Backup',
          description:
            'Safe transfer and backup of important files, photos, Tally records, and office documents.',
          kind: 'service',
          iconKey: 'Database',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Data Backup and Recovery.',
          enabled: true,
          order: 11,
        },
      ],
    },
    {
      id: 'cat-printers',
      code: 'B',
      title: 'Printer Services',
      subtitle: 'Sales, Setup, Repair & Supplies Support',
      description:
        'Support for home and office inkjet and laser printers including driver setup, wireless sharing, troubleshooting, and cartridge/toner guidance.',
      iconKey: 'Printer',
      accentColor: '#4f46e5',
      enabled: true,
      order: 2,
      items: [
        {
          id: 'srv-printer-sales',
          name: 'Printer Sales',
          description:
            'Guidance on choosing the right single-function or multifunction printer for home or office printing.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Printer',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Printer Sales and availability.',
          enabled: true,
          order: 1,
        },
        {
          id: 'srv-printer-install',
          name: 'Printer Installation',
          description:
            'USB and Wi-Fi printer setup, driver installation, scanner configuration, and network sharing.',
          kind: 'service',
          iconKey: 'Settings',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Printer Installation.',
          enabled: true,
          order: 2,
        },
        {
          id: 'srv-printer-repair',
          name: 'Printer Repair',
          description:
            'Fixes for paper jams, faded prints, connectivity drops, roller wear, and ink/head issues.',
          kind: 'service',
          iconKey: 'Wrench',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Printer Repair.',
          enabled: true,
          order: 3,
        },
        {
          id: 'srv-inkjet-printer',
          name: 'Inkjet Printer',
          description:
            'Ink tank and inkjet color printers suitable for photos, school projects, and home documents.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Printer',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Inkjet Printer availability.',
          enabled: true,
          order: 4,
        },
        {
          id: 'srv-laser-printer',
          name: 'Laser Printer',
          description:
            'High-speed monochrome and office laser printers built for regular billing and bulk documents.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'FileText',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Laser Printer availability.',
          enabled: true,
          order: 5,
        },
        {
          id: 'srv-cartridge-toner',
          name: 'Cartridge and Toner Support',
          description:
            'Assistance with compatible ink bottles, cartridges, toner replacements, and print quality checks.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Box',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Cartridge and Toner Support.',
          enabled: true,
          order: 6,
        },
      ],
    },
    {
      id: 'cat-cctv',
      code: 'C',
      title: 'CCTV & Security Systems',
      subtitle: 'Dome, Bullet Cameras, DVR/NVR & Remote View',
      description:
        'Complete surveillance setup for shops, offices, classes, and homes — including camera selection, cabling, recorder setup, and mobile viewing.',
      iconKey: 'Camera',
      accentColor: '#7c3aed',
      enabled: true,
      order: 3,
      items: [
        {
          id: 'srv-cctv-sales',
          name: 'CCTV Camera Sales',
          description:
            'Dome and bullet surveillance camera options suited for indoor rooms and outdoor entrances.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Camera',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about CCTV Camera Sales and availability.',
          enabled: true,
          order: 1,
        },
        {
          id: 'srv-cctv-install',
          name: 'CCTV Installation',
          description:
            'Neat camera mounting, power routing, cabling, angle calibration, and recording verification.',
          kind: 'service',
          iconKey: 'Video',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about CCTV Installation.',
          enabled: true,
          order: 2,
        },
        {
          id: 'srv-cctv-repair',
          name: 'CCTV Repair',
          description:
            'Troubleshooting blank feeds, adapter faults, damaged connectors, and hard disk recording errors.',
          kind: 'service',
          iconKey: 'Wrench',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about CCTV Repair.',
          enabled: true,
          order: 3,
        },
        {
          id: 'srv-dvr-setup',
          name: 'DVR Setup',
          description:
            'Configuration of analog/HD DVR boxes, surveillance storage formatting, and playback schedules.',
          kind: 'service',
          iconKey: 'Server',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about DVR Setup.',
          enabled: true,
          order: 4,
        },
        {
          id: 'srv-nvr-setup',
          name: 'NVR Setup',
          description:
            'IP camera NVR configuration, PoE switch integration, and continuous recording optimization.',
          kind: 'service',
          iconKey: 'HardDrive',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about NVR Setup.',
          enabled: true,
          order: 5,
        },
        {
          id: 'srv-cctv-networking',
          name: 'CCTV Networking',
          description:
            'Router port configuration, local LAN connectivity, and stable internet linking for security units.',
          kind: 'service',
          iconKey: 'Network',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about CCTV Networking.',
          enabled: true,
          order: 6,
        },
        {
          id: 'srv-remote-view',
          name: 'Remote Viewing Setup',
          description:
            'Secure mobile app and laptop setup so you can monitor your cameras live from anywhere.',
          kind: 'service',
          iconKey: 'Smartphone',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about CCTV Remote Viewing Setup.',
          enabled: true,
          order: 7,
        },
      ],
    },
    {
      id: 'cat-networking',
      code: 'D',
      title: 'Networking & Internet',
      subtitle: 'LAN, Wi-Fi Routers, Switches & Office Setup',
      description:
        'Stable wired and wireless networking for homes, cyber cafes, tuition centers, and small offices with clean cabling and troubleshooting.',
      iconKey: 'Network',
      accentColor: '#0284c7',
      enabled: true,
      order: 4,
      items: [
        {
          id: 'srv-lan-networking',
          name: 'LAN Networking',
          description:
            'Structured Ethernet cabling, RJ45 crimping, wall sockets, and reliable wired connectivity.',
          kind: 'service',
          iconKey: 'Cable',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about LAN Networking.',
          enabled: true,
          order: 1,
        },
        {
          id: 'srv-wifi-router',
          name: 'Wi-Fi Router Setup',
          description:
            'Router installation, dual-band Wi-Fi tuning, password security, and coverage placement advice.',
          kind: 'service',
          iconKey: 'Router',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Wi-Fi Router Setup.',
          enabled: true,
          order: 2,
        },
        {
          id: 'srv-switch-install',
          name: 'Network Switch Installation',
          description:
            'Expansion of wired ports for multiple computers, printers, and CCTV recorders using switches.',
          kind: 'service',
          iconKey: 'Server',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Network Switch Installation.',
          enabled: true,
          order: 3,
        },
        {
          id: 'srv-internet-setup',
          name: 'Internet Setup',
          description:
            'Broadband configuration, IP/DNS setup, and connecting desktops, laptops, and smart devices.',
          kind: 'service',
          iconKey: 'Wifi',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Internet Setup.',
          enabled: true,
          order: 4,
        },
        {
          id: 'srv-net-troubleshooting',
          name: 'Network Troubleshooting',
          description:
            'Resolving frequent disconnections, slow LAN speed, IP conflicts, and printer sharing drops.',
          kind: 'service',
          iconKey: 'Wrench',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Network Troubleshooting.',
          enabled: true,
          order: 5,
        },
        {
          id: 'srv-office-networking',
          name: 'Office Networking',
          description:
            'Shared file folders, centralized printer access, and multi-system office LAN planning.',
          kind: 'service',
          iconKey: 'Globe',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Office Networking.',
          enabled: true,
          order: 6,
        },
      ],
    },
    {
      id: 'cat-accessories',
      code: 'E',
      title: 'Computer Accessories',
      subtitle: 'Peripherals, Audio, Cables & USB Gear',
      description:
        'Essential daily computer peripherals, audio gear, cables, connectors, and portable storage devices. Stock varies — enquire for availability.',
      iconKey: 'Headphones',
      accentColor: '#0891b2',
      enabled: true,
      order: 5,
      items: [
        {
          id: 'acc-keyboard',
          name: 'Keyboard',
          description:
            'Wired and wireless keyboards for comfortable office work, typing practice, and desktop setups.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Keyboard',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Keyboard availability.',
          enabled: true,
          order: 1,
        },
        {
          id: 'acc-mouse',
          name: 'Mouse',
          description:
            'Optical wired and compact wireless mice suitable for laptops, desktops, and daily computing.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Mouse',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Mouse availability.',
          enabled: true,
          order: 2,
        },
        {
          id: 'acc-speakers',
          name: 'Speakers',
          description:
            'Compact USB desktop speakers and portable speakers for clear audio playback.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Speaker',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Speakers availability.',
          enabled: true,
          order: 3,
        },
        {
          id: 'acc-headphones',
          name: 'Headphones',
          description:
            'Wired earphones, neckbands, and headphones for online classes, calls, and everyday listening.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Headphones',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Headphones availability.',
          enabled: true,
          order: 4,
        },
        {
          id: 'acc-webcam',
          name: 'Webcam',
          description:
            'USB webcams for desktop video meetings, interviews, and online training sessions.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Webcam',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Webcam availability.',
          enabled: true,
          order: 5,
        },
        {
          id: 'acc-usb',
          name: 'USB Accessories',
          description:
            'USB hubs, card readers, Bluetooth dongles, Wi-Fi adapters, and everyday USB utilities.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Usb',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about USB Accessories availability.',
          enabled: true,
          order: 6,
        },
        {
          id: 'acc-cables',
          name: 'Cables and Connectors',
          description:
            'HDMI, VGA, LAN/Ethernet patch cables, power cords, USB cables, and display adapters.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Cable',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Cables and Connectors availability.',
          enabled: true,
          order: 7,
        },
        {
          id: 'acc-storage',
          name: 'Storage Devices',
          description:
            'Pen drives / USB flash drives, memory cards, and portable external backup storage options.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'HardDrive',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Storage Devices availability.',
          enabled: true,
          order: 8,
        },
        {
          id: 'acc-other',
          name: 'Other Computer Accessories',
          description:
            'Laptop chargers, mouse pads, cooling pads, cleaning kits, and related workstation add-ons.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'ShoppingBag',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Computer Accessories availability.',
          enabled: true,
          order: 9,
        },
      ],
    },
    {
      id: 'cat-components',
      code: 'F',
      title: 'Computer Components',
      subtitle: 'Internal PC Parts & Replacement Hardware',
      description:
        'Core internal desktop and laptop parts for new builds, repairs, and upgrades. Contact us to confirm compatibility and current availability.',
      iconKey: 'Cpu',
      accentColor: '#2563eb',
      enabled: true,
      order: 6,
      items: [
        {
          id: 'cmp-ram',
          name: 'RAM',
          description:
            'Desktop and laptop memory modules for faster multitasking and smoother software execution.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'MemoryStick',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about RAM availability and compatibility.',
          enabled: true,
          order: 1,
        },
        {
          id: 'cmp-ssd',
          name: 'SSD',
          description:
            'SATA and NVMe solid-state drives for quick boot times and responsive application loading.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Zap',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about SSD availability.',
          enabled: true,
          order: 2,
        },
        {
          id: 'cmp-hdd',
          name: 'HDD',
          description:
            'Internal desktop, laptop, and surveillance hard disk drives for large-capacity storage.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'HardDrive',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about HDD availability.',
          enabled: true,
          order: 3,
        },
        {
          id: 'cmp-motherboard',
          name: 'Motherboard',
          description:
            'Replacement and upgrade motherboards matched to your processor and cabinet form factor.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Layers',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Motherboard availability.',
          enabled: true,
          order: 4,
        },
        {
          id: 'cmp-processor',
          name: 'Processor',
          description:
            'CPU options for office PCs, accounting systems, graphic design, and CAD workstations.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Cpu',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Processor availability.',
          enabled: true,
          order: 5,
        },
        {
          id: 'cmp-smps',
          name: 'SMPS / Power Supply',
          description:
            'Replacement desktop power supply units for stable, safe component power delivery.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Zap',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about SMPS / Power Supply availability.',
          enabled: true,
          order: 6,
        },
        {
          id: 'cmp-cabinet',
          name: 'Cabinet',
          description:
            'Standard office and mid-tower desktop PC cabinets with clean front USB and airflow design.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Box',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Desktop Cabinet availability.',
          enabled: true,
          order: 7,
        },
        {
          id: 'cmp-cooling-fans',
          name: 'Cooling Fans',
          description:
            'CPU coolers and case cooling fans to prevent overheating and maintain quiet operation.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Fan',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Cooling Fans availability.',
          enabled: true,
          order: 8,
        },
        {
          id: 'cmp-other',
          name: 'Other Hardware Components',
          description:
            'Graphics cards, CMOS batteries, optical drives, internal cables, and laptop replacement parts.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Settings',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Computer Hardware Components availability.',
          enabled: true,
          order: 9,
        },
      ],
    },
    {
      id: 'cat-other-tech',
      code: 'G',
      title: 'Other Technology Products',
      subtitle: 'Monitors, Tablets & Complete Computing Devices',
      description:
        'Additional technology devices featured in our service showcase including display monitors, tablets, desktop bundles, and related devices.',
      iconKey: 'Tablet',
      accentColor: '#5b21b6',
      enabled: true,
      order: 7,
      items: [
        {
          id: 'oth-monitors',
          name: 'Computer Monitors',
          description:
            'LED and HD display monitors for desktop setups, dual-screen work, and CCTV viewing.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Monitor',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Computer Monitors availability.',
          enabled: true,
          order: 1,
        },
        {
          id: 'oth-tablets',
          name: 'Tablets',
          description:
            'Support and enquiry for everyday tablets suited for reading, browsing, and online learning.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Tablet',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Tablets availability.',
          enabled: true,
          order: 2,
        },
        {
          id: 'oth-desktop-sets',
          name: 'Desktop & Refurbished Systems',
          description:
            'Complete tower, monitor, keyboard, and mouse setups for homes, shops, and offices.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Laptop',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Desktop & Refurbished Systems availability.',
          enabled: true,
          order: 3,
        },
        {
          id: 'oth-smart-devices',
          name: 'Mobile & Display Devices',
          description:
            'Basic device connectivity, data transfer, backup, and accessory support enquiries.',
          kind: 'product',
          availabilityNote: 'Enquire for Availability',
          iconKey: 'Smartphone',
          buttonLabel: 'Enquire on WhatsApp',
          whatsappMessage:
            'Hello Klik Computer, I want to enquire about Mobile & Display Devices availability.',
          enabled: true,
          order: 4,
        },
      ],
    },
  ],
  galleryTitle: 'Service & Product Showcase',
  gallerySubtitle:
    'A glimpse of our computer repair, sales, CCTV, printer, and accessories lineup. Upload more real shop and product photos via Admin > Services & Sales.',
  gallery: [
    {
      id: 'sgal-banner',
      title: 'Same Day On-Site Service Showcase',
      caption:
        'Desktop repair, printers, CCTV cameras, DVR/NVR, HDD storage, monitors, tablets, keyboards, mice, speakers, USB drives & cables.',
      imageUrl: '/images/services-banner-ref.jpg',
      visible: true,
      order: 1,
    },
    {
      id: 'sgal-workstation',
      title: 'Desktop Workstation & Setup',
      caption: 'Custom desktop assemblies, monitors, and office workstation setups.',
      imageUrl: '/images/hero-workstation.jpg',
      visible: true,
      order: 2,
    },
    {
      id: 'sgal-laptop',
      title: 'Laptop Repair & Upgrades',
      caption: 'Professional laptop diagnostics, SSD/RAM upgrades, and Windows installation.',
      imageUrl: '/images/about-laptop.jpg',
      visible: true,
      order: 3,
    },
  ],
  whyTitle: 'Why Choose Klik Computer',
  whySubtitle:
    'Reliable local IT support backed by hands-on hardware knowledge and honest recommendations.',
  whyItems: [
    {
      id: 'why-1',
      title: 'Same-Day On-Site Support',
      description:
        'Fast doorstep diagnosis and troubleshooting for homes, shops, and small offices.',
      iconKey: 'Zap',
      enabled: true,
    },
    {
      id: 'why-2',
      title: 'Complete IT Under One Roof',
      description:
        'Repair, upgrades, printers, CCTV security, networking, accessories, and training in one place.',
      iconKey: 'ShieldCheck',
      enabled: true,
    },
    {
      id: 'why-3',
      title: 'Transparent Guidance',
      description:
        'Clear problem explanation, compatible part selection, and honest availability confirmation.',
      iconKey: 'CheckCircle2',
      enabled: true,
    },
    {
      id: 'why-4',
      title: 'Experienced Technical Team',
      description:
        'Practical hardware and software expertise from the trainers behind Klik Computer.',
      iconKey: 'Wrench',
      enabled: true,
    },
  ],
  enquiryTitle: 'Service & Product Enquiry',
  enquirySubtitle:
    'Need laptop repair, printer support, CCTV installation, or product availability? Submit your request below or message us directly on WhatsApp.',
};
