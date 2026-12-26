// Objective 1.3: cloud concepts and connectivity options.
const C = { igw: '#3451d1', nat: '#0e9f8e', sg: '#c8333b', vm: '#8e4ec6', db: '#b0568a', onp: '#5b6475', vpn: '#d4890b', dx: '#1a7f4b' };
const data = {
  vpc: {
    title: 'A virtual private cloud, end to end',
    views: [{
      name: 'VPC', vb: [800, 440], mobile: {"groups": [{"x": 8, "y": 8, "w": 310, "h": 78, "label": "Internet", "color": "#5b6475"}, {"x": 8, "y": 104, "w": 310, "h": 386, "label": "Cloud region · VPC 10.0.0.0/16", "color": "#3451d1", "dash": false, "lb": true}, {"x": 16, "y": 170, "w": 294, "h": 146, "label": "Public subnet 10.0.1.0/24", "color": "#0e9f8e", "lb": true}, {"x": 16, "y": 328, "w": 294, "h": 84, "label": "Private subnet 10.0.2.0/24", "color": "#b0568a"}, {"x": 8, "y": 506, "w": 310, "h": 74, "label": "On-premises", "color": "#5b6475"}], "pos": {"net": [74, 54], "upd": [248, 54], "igw": [262, 136], "web": [84, 204], "sg": [84, 264], "natgw": [248, 234], "app": [248, 378], "db": [84, 378], "vgw": [84, 442], "hq": [84, 548]}}, 
      groups: [
        { x: 8, y: 8, w: 140, h: 444, label: 'Internet', color: '#5b6475' },
        { x: 184, y: 8, w: 412, h: 444, label: 'Cloud region · VPC 10.0.0.0/16', color: C.igw, dash: false },
        { x: 300, y: 40, w: 280, h: 196, label: 'Public subnet 10.0.1.0/24', color: C.nat },
        { x: 272, y: 264, w: 308, h: 118, label: 'Private subnet 10.0.2.0/24', color: C.db },
        { x: 632, y: 8, w: 136, h: 444, label: 'On-premises', color: C.onp },
      ],
      nodes: [
        { id: 'net', x: 78, y: 110, label: 'Internet users', color: '#5b6475', info: 'Anyone on the Internet.' },
        { id: 'upd', x: 78, y: 320, label: 'Update servers', color: '#5b6475', info: 'Patch and package repositories on the Internet.' },
        { id: 'igw', x: 240, y: 215, label: 'IGW', color: C.igw, w: 54, info: '<b>Internet gateway.</b> Connects the VPC to the Internet in both directions. A subnet is "public" because its route table sends 0.0.0.0/0 to the IGW, and its instances have public IPs.' },
        { id: 'web', x: 372, y: 160, label: 'Web server', sub: 'public IP', color: C.vm, info: 'A VM in the public subnet. Reachable from the Internet only on the ports its security group allows.' },
        { id: 'sg', x: 372, y: 95, label: 'Security group', sub: 'allow 443 in', color: C.sg, info: '<b>Network security group.</b> A stateful virtual firewall attached to an instance or interface. You list what to allow; return traffic is allowed automatically. <b>Security lists</b> (Oracle Cloud) and network ACLs (AWS, stateless) apply rules to a whole subnet.' },
        { id: 'natgw', x: 510, y: 205, label: 'NAT gateway', color: C.nat, info: '<b>NAT gateway.</b> Lets instances in private subnets start outbound connections (updates, APIs) while blocking any connection started from the Internet. It sits in a public subnet and uses the IGW.' },
        { id: 'app', x: 510, y: 320, label: 'App server', sub: 'private only', color: C.vm, info: 'No public IP. Its route table sends 0.0.0.0/0 to the NAT gateway.' },
        { id: 'db', x: 372, y: 320, label: 'Database', sub: 'private only', color: C.db, info: 'Reachable only from inside the VPC or over the private connection to on-premises.' },
        { id: 'vgw', x: 372, y: 420, label: 'VPN / DX gw', color: C.vpn, info: 'The cloud end of a site-to-site VPN or a Direct Connect link. Routes on-premises prefixes into the VPC.' },
        { id: 'hq', x: 700, y: 420, label: 'HQ router', color: C.onp, w: 100, info: 'Your on-premises edge.' },
      ],
      edges: [['net', 'igw'], ['upd', 'igw'], ['igw', 'web'], ['web', 'sg'], ['igw', 'natgw'], ['natgw', 'app'], ['app', 'db'], ['db', 'vgw'], ['vgw', 'hq']],
      flows: [
        { name: 'Visitor reaches web server', path: ['net', 'igw', 'web'], steps: ['A user on the Internet browses to the web server\'s public IP.', 'The internet gateway brings the traffic into the VPC.', 'The security group allows TCP 443 and the web server answers. Return traffic is allowed because the group is stateful.'] },
        { name: 'Private server gets updates', color: C.nat, path: ['app', 'natgw', 'igw', 'upd'], steps: ['The app server has no public IP. It starts an outbound connection.', 'The NAT gateway translates its source to the NAT gateway\'s public IP.', 'Out through the internet gateway.', 'The update server answers. Nobody on the Internet can start a connection to the app server.'] },
        { name: 'HQ queries the database', color: C.vpn, path: ['hq', 'vgw', 'db'], steps: ['The HQ router sends a user\'s database query toward the cloud.', 'Traffic crosses the site-to-site VPN (encrypted, over the Internet) or Direct Connect (private circuit) to the gateway.', 'The database answers on its private IP. It never touches the Internet.'] },
      ],
      caption: 'Click a component, or trace a flow.',
    }],
  },
  connect: { cmp: {"cols": ["Path", "Encrypted", "Setup time", "Performance", "For"], "rows": [["Public Internet", "Yes, IPSec", "Minutes", "Varies with the Internet", "Whole site"], ["Private circuit", "Not by default (add MACsec or IPSec)", "Weeks", "Consistent, high bandwidth", "Whole site"], ["Public Internet", "Yes, TLS", "Minutes", "Varies with the Internet", "Single users"]]},
    title: 'Getting from on-premises to the cloud', layout: 'chips', items: [
      { k: 'Site-to-site VPN', color: C.vpn, facts: [['Path', 'public Internet'], ['Security', 'IPSec encrypted'], ['Setup', 'minutes']], text: 'Cheap and quick. Bandwidth and latency depend on the Internet.' },
      { k: 'Direct Connect', color: C.dx, facts: [['Path', 'private circuit'], ['Latency', 'consistent'], ['Setup', 'weeks']], text: 'A dedicated private link to the provider (AWS Direct Connect; Azure ExpressRoute and Google Cloud Interconnect are the same idea). Predictable performance, higher cost. Not encrypted by default.', trap: 'Private does not mean encrypted. Run a VPN over it if the data needs encryption.' },
      { k: 'Client VPN', color: C.vm, facts: [['For', 'single users'], ['Usually', 'TLS'], ['Lands in', 'the VPC']], text: 'Remote users connect straight into the VPC.' },
    ],
  },
  service: {
    title: 'Who manages what', cols: ['On-prem', 'IaaS', 'PaaS', 'SaaS'],
    rows: ['Applications', 'Data', 'Runtime', 'Middleware', 'Operating system', 'Virtualization', 'Servers', 'Storage', 'Networking'],
    cells: [[0, 0, 0, 1], [0, 0, 0, 0], [0, 0, 1, 1], [0, 0, 1, 1], [0, 0, 1, 1], [0, 1, 1, 1], [0, 1, 1, 1], [0, 1, 1, 1], [0, 1, 1, 1]],
    a: 'You', b: 'Provider', start: 1,
    notes: ['You buy, rack, patch, and power everything.', 'Rent VMs, storage, and networks. Example: EC2, Azure VMs.', 'Bring your code; the provider runs the platform. Example: Azure App Service, Heroku.', 'Just use the software. Example: Microsoft 365, Salesforce. You are still responsible for your data and who has access.'],
  },
  deploy: { cmp: {"cols": ["Run by", "Tenants", "Hosted", "Best for"], "rows": [["Cloud provider", "Many", "Provider data centers", "Pay as you go, fast scale"], ["One organization", "One", "On-prem or dedicated", "Control, compliance"], ["Both", "Mixed", "Both, joined by VPN or Direct Connect", "Migration, bursting, keeping some data on-prem"]]},
    title: 'Deployment models', layout: 'chips', items: [
      { k: 'Public', color: C.igw, facts: [['Owned by', 'provider'], ['Tenants', 'many'], ['Pay', 'as you go']], text: 'Shared infrastructure run by AWS, Azure, Google, and others.' },
      { k: 'Private', color: C.db, facts: [['Used by', 'one org'], ['Hosted', 'on-prem or dedicated'], ['Control', 'full']], text: 'Cloud-style self-service and automation for a single organization.' },
      { k: 'Hybrid', color: C.nat, facts: [['Mix of', 'public + private/on-prem'], ['Joined by', 'VPN or Direct Connect'], ['Common for', 'migration, bursting']], text: 'Workloads span both, with connectivity and identity tying them together.' },
    ],
  },
  scale: { table: [["Means", "Can grow to handle more load", "Grows and shrinks with demand", "Many customers share hardware"], ["How", "Up (bigger VM) or out (more VMs)", "Out, then back in", "Logical isolation per tenant"], ["Automatic", "Not necessarily", "Yes, autoscaling", "n/a"], ["Example", "Add servers as the business grows", "More VMs at 9 AM, fewer at 2 AM", "Tenants A, B, C on one host"]],
    title: 'Scale terms', tabs: [
      { name: 'Scalability', html: `<div class="qq"><div class="ql">Scale up (vertical)</div><div class="qp"><i>4 vCPU</i><i class="v">16 vCPU</i></div><div class="ql">Scale out (horizontal)</div><div class="qp"><i>VM</i><i class="v">VM</i><i class="v">VM</i><i class="v">VM</i></div></div>`, caption: '<b>Scalability</b> is the ability to grow to meet more demand: bigger instances (up) or more instances (out).' },
      { name: 'Elasticity', html: `<div class="qq"><div class="ql">09:00 traffic spike</div><div class="qp"><i>VM</i><i class="v">VM</i><i class="v">VM</i><i class="v">VM</i></div><div class="ql">02:00 quiet</div><div class="qp"><i>VM</i></div></div>`, caption: '<b>Elasticity</b> is scaling automatically, up and back down, as demand changes, so you only pay for what you use.' },
      { name: 'Multitenancy', html: `<div class="qq"><div class="ql">One physical host</div><div class="qp"><i class="v">Tenant A</i><i style="background:#8e4ec6">Tenant B</i><i style="background:#d4890b">Tenant C</i></div></div>`, caption: '<b>Multitenancy</b> means many customers share the same hardware, isolated from each other. It drives down cost; the risk is a flaw that breaks isolation.' },
    ],
  },
  nfv: { items: [['NFV', 'network functions as software on standard servers'], ['Examples', 'virtual router, firewall, load balancer'], ['Gain', 'deploy in minutes, no hardware']] },
  which: {
    title: 'Pick the cloud term', items: [
      { q: 'Private instances need to download patches but must not accept inbound connections from the Internet.', o: ['NAT gateway', 'Internet gateway', 'Direct Connect'], a: 0, why: 'NAT gateways allow outbound only.' },
      { q: 'A company wants a predictable, private, high-bandwidth link to its cloud provider.', o: ['Direct Connect', 'Site-to-site VPN', 'Internet gateway'], a: 0, why: 'A dedicated circuit gives consistent latency.' },
      { q: 'Developers deploy code; the provider patches the OS and runtime.', o: ['PaaS', 'IaaS', 'SaaS'], a: 0, why: 'Platform as a service.' },
      { q: 'An e-commerce site adds servers automatically on Black Friday and removes them after.', o: ['Elasticity', 'Multitenancy', 'NFV'], a: 0, why: 'Automatic up and down is elasticity.' },
      { q: 'Replace a hardware firewall with a firewall VM from the cloud marketplace.', o: ['NFV', 'SaaS', 'VPC peering'], a: 0, why: 'Network functions virtualization.' },
      { q: 'Allow inbound HTTPS to one VM, statefully.', o: ['Network security group', 'NAT gateway', 'Route table'], a: 0, why: 'Security groups are stateful per-instance firewalls.' },
      { q: 'Some workloads stay in the company\'s data center while others run in Azure, connected by VPN.', o: ['Hybrid', 'Private', 'Public'], a: 0, why: 'A mix of on-premises and public cloud.' },
      { q: 'An isolated, private network you define inside a public cloud.', o: ['VPC', 'CDN', 'SAN'], a: 0, why: 'Virtual private cloud (VNet in Azure).' },
    ],
  },
};

export default {
  id: '1-3',
  minutes: 30,
  summary: 'How a virtual private cloud is built and secured, how you connect to it, and the deployment and service models.',
  data,
  sections: [
    { id: 'vpc', title: 'Inside a VPC', covers: [1, 2, 3], html: `
<p class="lede">A VPC is your own isolated network in a public cloud (Azure calls it a VNet). Gateways decide what reaches it.</p>
<div data-w="diagram" data-d="vpc"></div>
<div class="callout trap"><b>Exam trap</b> Internet gateway: both directions. NAT gateway: outbound only, for private subnets.</div>` },
    { id: 'connect', title: 'Connectivity', covers: [4], html: `<div data-w="explorer" data-d="connect"></div>` },
    { id: 'nfv', title: 'Network functions virtualization', covers: [0], html: `
<p class="lede">Routers, firewalls, and load balancers as software instead of appliances.</p>
<div data-w="keyfacts" data-d="nfv"></div>` },
    { id: 'models', title: 'Deployment and service models', covers: [5, 6], html: `
<div data-w="explorer" data-d="deploy"></div>
<div data-w="matrix" data-d="service"></div>` },
    { id: 'scale', title: 'Scalability, elasticity, multitenancy', covers: [7], html: `<div data-w="compare" data-d="scale"></div><div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'NAT gateway = outbound only for private subnets. Internet gateway = two-way Internet access.',
    'Security groups are stateful and attach to instances or interfaces. AWS network ACLs are stateless and attach to subnets.',
    'Direct Connect is private but not encrypted by default.',
    'Elasticity is automatic scaling up and down. Scalability is the ability to grow.',
    'SaaS: the provider runs everything, but you still own your data and access control.',
    'NFV runs network functions as VMs; do not confuse it with SDN (objective 1.8), which separates the control plane.',
  ],
  cards: [
    ['VPC', 'Virtual private cloud. An isolated network you define inside a public cloud (Azure: VNet).'],
    ['Public subnet', 'A subnet whose route table sends 0.0.0.0/0 to an internet gateway.'],
    ['Private subnet', 'No direct route from the Internet. Outbound via a NAT gateway.'],
    ['Internet gateway', 'Connects a VPC to the Internet in both directions.'],
    ['NAT gateway', 'Lets private instances start outbound connections; blocks inbound ones.'],
    ['Network security group', 'Stateful virtual firewall rules on an instance, interface, or subnet.'],
    ['Security list', 'Oracle Cloud firewall rules applied to a whole subnet.'],
    ['NFV', 'Network functions virtualization: routers, firewalls, and load balancers as software.'],
    ['Site-to-site VPN to cloud', 'Encrypted IPSec tunnel over the Internet. Quick and cheap.'],
    ['Direct Connect', 'Dedicated private circuit to a cloud provider. Consistent latency, not encrypted by default.'],
    ['Public cloud', 'Provider-owned, shared by many tenants.'],
    ['Private cloud', 'Cloud infrastructure for one organization.'],
    ['Hybrid cloud', 'Mix of public cloud with private cloud or on-premises.'],
    ['IaaS', 'Rent compute, storage, and network. You manage OS and up.'],
    ['PaaS', 'Provider manages OS and runtime. You manage your application and data.'],
    ['SaaS', 'Provider runs the whole application. You manage data and users.'],
    ['Scalability', 'Ability to handle more load: scale up (bigger) or out (more).'],
    ['Elasticity', 'Automatic scaling up and down with demand.'],
    ['Multitenancy', 'Many customers share infrastructure, isolated logically.'],
  ],
  quiz: [
    { q: 'Instances in a private subnet must download updates but must not be reachable from the Internet. What should be deployed?', o: ['Internet gateway', 'NAT gateway', 'Direct Connect', 'Load balancer'], a: 1, why: 'A NAT gateway allows outbound connections only.' },
    { q: 'Which cloud component acts as a stateful firewall for an individual VM?', o: ['Route table', 'Network security group', 'Internet gateway', 'VPC peering'], a: 1, why: 'Security groups apply stateful rules to instances or interfaces.' },
    { q: 'A company needs consistent latency and high bandwidth between its data center and its cloud provider. Which option fits best?', o: ['Site-to-site VPN', 'Client VPN', 'Direct Connect', 'NAT gateway'], a: 2, why: 'A dedicated private circuit gives predictable performance.' },
    { q: 'Which service model gives the customer control of the operating system?', o: ['SaaS', 'PaaS', 'IaaS', 'FaaS'], a: 2, why: 'In IaaS you manage the OS and everything above it.' },
    { q: 'A web app automatically adds servers during peak hours and removes them at night. What is this?', o: ['Multitenancy', 'Elasticity', 'NFV', 'Hybrid cloud'], a: 1, why: 'Automatic scaling in both directions is elasticity.' },
    { q: 'Which describes running a virtual firewall instead of a hardware appliance?', o: ['SDN', 'NFV', 'SaaS', 'VXLAN'], a: 1, why: 'Network functions virtualization.' },
    { q: 'Email is provided through Microsoft 365. Which service model is this?', o: ['IaaS', 'PaaS', 'SaaS', 'Private cloud'], a: 2, why: 'Using a complete application is SaaS.' },
    { q: 'What makes a subnet in a VPC "public"?', o: ['It uses public IP space for the subnet', 'Its route table sends 0.0.0.0/0 to an internet gateway', 'It has a NAT gateway', 'It has no security group'], a: 1, why: 'The default route to an IGW makes it public.' },
    { q: 'Many customers share the same physical cloud hardware with logical isolation. What is this called?', o: ['Elasticity', 'Multitenancy', 'Scalability', 'Hybrid'], a: 1, why: 'Multitenancy.' },
    { q: 'An organization keeps sensitive databases on-premises and runs its web tier in a public cloud. Which deployment model is this?', o: ['Public', 'Private', 'Hybrid', 'Community'], a: 2, why: 'A mix of on-premises and public cloud is hybrid.' },
    { q: 'Which statement about Direct Connect is true?', o: ['It is encrypted by default', 'It runs over the public Internet', 'It is a dedicated private connection', 'It replaces the internet gateway'], a: 2, why: 'It is a private circuit, not encrypted by default.' },
  ],
};
