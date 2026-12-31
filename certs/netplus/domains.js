// The overview page of each domain (#dom-1). The format is above domain() in js/app.js.
export default {
  1: {
    lead: 'How data gets from one computer to another: the layers, the devices, the addresses, and the cables. Everything later builds on it.',
    story: ['You open a website from your desk', [
      ['1-7', 'Your computer has an IP address, and sees that the website is not on its own network.'],
      ['1-5', 'The data leaves as signals on a cable or over Wi-Fi.'],
      ['1-2', 'A switch and a router pass it on, and a firewall checks it.'],
      ['1-4', 'It arrives at port 443, where the web service is listening.'],
    ]],
    parts: {
      '1-1': 'Which layer does this job?',
      '1-2': 'Which device do you need, and where does it go?',
      '1-3': 'What do you rent in a cloud, and how do you connect to it?',
      '1-4': 'Which service uses this port, and who receives the packet?',
      '1-5': 'Which cable, connector, or radio fits?',
      '1-6': 'How are the devices laid out, and why?',
      '1-7': 'Which addresses belong to the same network?',
      '1-8': 'What changes when software runs the network?',
    },
    mix: [
      ['Switch', 'Router', 'A switch moves frames inside one network by MAC address. A router moves packets between networks by IP address.'],
      ['TCP', 'UDP', 'TCP checks that everything arrives, and in order. UDP just sends, which is faster and suits calls and video.'],
      ['Infrastructure (IaaS)', 'Software (SaaS)', 'With IaaS you rent servers and still manage the operating system. With SaaS you only use the finished app.'],
    ],
    links: [[2, 'builds what you learn to name here.'], [5, 'uses the layers to find a fault.']],
  },
  2: {
    lead: 'Build the network: routes, switches, Wi-Fi, and the room where the equipment lives.',
    story: ['A company moves to a new floor', [
      ['2-4', 'Racks, power, and cooling go into the equipment room.'],
      ['2-2', 'Phones and computers share the switches, each in its own VLAN.'],
      ['2-1', 'A router connects the VLANs with each other and with the internet.'],
      ['2-3', 'Access points cover the floor, on channels that do not disturb each other.'],
    ]],
    parts: {
      '2-1': 'How does a router choose the path?',
      '2-2': 'How do you split a switch into networks, and keep it free of loops?',
      '2-3': 'Which band, channel, and security does the Wi-Fi need?',
      '2-4': 'Where does the equipment go, and what keeps it running?',
    },
    mix: [
      ['Access port', 'Trunk port', 'An access port carries one VLAN to a device. A trunk carries many VLANs between switches, and tags each frame.'],
      ['Static route', 'Dynamic route', 'You type a static route, and it stays as it is. Routers tell each other dynamic routes, and change them when a link fails.'],
      ['Main distribution frame (MDF)', 'Intermediate distribution frame (IDF)', 'The MDF is the main room, where the outside line comes in. An IDF is a smaller closet that serves one floor or area.'],
    ],
    links: [[1, 'has the addresses and cables that you use here.'], [5, 'repairs what goes wrong with switches, routes, and Wi-Fi.']],
  },
  3: {
    lead: 'Keep the network running: document it, watch it, hand out addresses, and be ready for a disaster.',
    story: ['A switch fails at night', [
      ['3-2', 'Monitoring notices it and sends an alert.'],
      ['3-5', 'You connect from home through a VPN, and reach the equipment over a separate management link.'],
      ['3-1', 'The diagram shows what was connected, and the saved configuration goes on the spare switch.'],
      ['3-3', 'The recovery plan says how long this may take.'],
    ]],
    parts: {
      '3-1': 'What do you write down, and how do you change things safely?',
      '3-2': 'What is normal, and how do you notice when it changes?',
      '3-3': 'How fast must you be back, and how much data can you lose?',
      '3-4': 'Where do addresses, names, and the time come from?',
      '3-5': 'How do you reach the network and its devices from somewhere else?',
    },
    mix: [
      ['Recovery time objective (RTO)', 'Recovery point objective (RPO)', 'RTO is how long you can be down. RPO is how much data, measured in time, you can lose.'],
      ['DHCP reservation', 'DHCP exclusion', 'A reservation always gives one device the same address. An exclusion keeps addresses out of the pool, so nobody gets them.'],
      ['Split tunnel', 'Full tunnel', 'With a split tunnel, only company traffic goes through the VPN. With a full tunnel, all traffic does.'],
    ],
    links: [[2, 'builds the network that you run here.'], [5, 'takes over when monitoring finds a fault.']],
  },
  4: {
    lead: 'Protect the network: the basic ideas, the attacks, and the defenses that stop them. It is the smallest domain on the exam.',
    story: ['A stranger plugs a laptop into a meeting room', [
      ['4-2', 'The laptop starts to answer in the name of the router, to read other people’s traffic.'],
      ['4-3', 'The switch port accepts only known devices, so it shuts the laptop out.'],
      ['4-1', 'Even on the inside, visitors are kept in a separate part of the network.'],
    ]],
    parts: {
      '4-1': 'What does security protect, and what are its building blocks?',
      '4-2': 'Which attack is this, and how can you tell?',
      '4-3': 'Which defense stops it, and where does it go?',
    },
    mix: [
      ['Authentication', 'Authorization', 'Authentication proves who you are. Authorization decides what you may do after that.'],
      ['Rogue access point', 'Evil twin', 'A rogue access point is any one connected to your network without permission. An evil twin copies your Wi-Fi name to trick people into joining.'],
      ['Access control list', 'Content filter', 'An access control list looks at addresses, ports, and protocols. A content filter looks at what is asked for, such as the website.'],
    ],
    links: [[2, 'has the switch and Wi-Fi settings that these defenses change.'], [3, 'watches for the signs of an attack.']],
  },
  5: {
    lead: 'Something does not work. Find the cause in a fixed order, with the right tool. It is the largest domain on the exam.',
    story: ['“The internet is down”', [
      ['5-1', 'You ask what changed, and find out that it is only one desk.'],
      ['5-2', 'The link light is on, so the cable is probably fine.'],
      ['5-5', 'A ping to an address on the internet works, but a name does not.'],
      ['5-3', 'The computer has the wrong DNS server. You correct it, test it, and write it down.'],
    ]],
    parts: {
      '5-1': 'In which order do you look for a fault?',
      '5-2': 'Is it the cable, the port, or the power?',
      '5-3': 'Is it the switch, the route, or the address?',
      '5-4': 'It works, but why is it slow?',
      '5-5': 'Which tool answers this question?',
    },
    mix: [
      ['Latency', 'Jitter', 'Latency is how long a packet takes. Jitter is how much that time changes, which makes calls choppy.'],
      ['ping', 'traceroute', 'A ping tells you whether the other end answers. A traceroute lists the routers on the way, so you see where it stops.'],
      ['Wrong gateway', 'Wrong DNS server', 'With a wrong gateway, nothing outside your own network answers. With a wrong DNS server, addresses work but names do not.'],
    ],
    links: [[1, 'has the layers that you work through.'], [2, 'shows how it should look when it works.']],
  },
};
