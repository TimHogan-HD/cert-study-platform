// What the teaching figures on the AZ-900 crash course say, by day. js/teach.js draws them:
// start (the problem and the idea), worked (an example with the thinking shown), ask (why, or what if) and recall.
export const TEACH = {
  'day-1': {
    start: {
      problem: 'A small company runs its shop on a server in a closet. It is overloaded in December and idle in March. It is also seven years old. Should they buy a bigger one?',
      idea: 'The cloud replaces <b>owning</b> hardware with <b>renting</b> a service. Two questions sort almost everything on this day:',
      points: ['<b>How do you pay:</b> up front, or for what you use?', '<b>Who does the work:</b> you, or Microsoft?'],
      know: ['Tell public, private, and hybrid cloud apart', 'Say who is responsible for each layer', 'Choose between IaaS, PaaS, and SaaS', 'Hear the difference between scalability and elasticity in a question'],
    },
    askHybrid: {
      q: 'A hospital runs 40 virtual machines on its own Hyper-V servers. It also has an Azure subscription that nobody uses. Which cloud model is this today?',
      o: [
        ['Hybrid, because the hospital has both', false, 'Having both is not enough. Do the two work together?'],
        ['Public, because it has an Azure subscription', false, 'Look at where the work happens. Who owns the servers under those 40 machines?'],
        ['Private, because nothing connects its servers to Azure', true, 'The hospital owns and runs everything it uses. A live connection to Azure, with work on both sides, would make it hybrid.'],
      ],
    },
    askShared: {
      q: 'A company moves its app from virtual machines to App Service. A week later, someone signs in with a stolen password. Whose job was it to prevent that?',
      o: [
        ['Microsoft, because App Service is managed', false, 'The operating system and runtime moved to Microsoft. Which layers never move?'],
        ['The company, because accounts stay with the customer', true, 'PaaS takes patching off your hands, but not identity. Turning on MFA, for example, is still up to you.'],
        ['Nobody, because a stolen password looks like a normal sign-in', false, 'It is hard to spot, but the layer still has an owner. Who decides how people sign in?'],
      ],
    },
    askElastic: {
      q: 'Every December, an admin adds ten virtual machines by hand. In January, the admin removes them. Is that elasticity?',
      o: [
        ['Yes, because capacity goes up and down with demand', false, 'That is half of it. Who notices the demand here, and who reacts?'],
        ['No, it is agility, because the machines are ready in minutes', false, 'Agility is about how fast you can set something up. This question is about matching capacity to demand.'],
        ['No, it is scalability, because a person does it', true, 'The system <b>can</b> grow, and that is scalability. Elastic means it grows and shrinks <b>by itself</b>.'],
      ],
    },
    service: {
      title: 'IaaS, PaaS, or SaaS?', q: 'A company wants to move its own payroll web app to Azure. (A made-up case.)',
      rows: [
        ['The company wrote the app itself.', 'SaaS would be the least work. But SaaS is a finished app that <b>somebody else</b> wrote.', 'Cross out SaaS.'],
        ['Nobody there has time to patch Windows.', 'A virtual machine could run the app. But patching a virtual machine is the customer\'s job.', 'Cross out IaaS.'],
        ['It needs a web server and a database.', 'Both exist as managed platforms. Microsoft runs the operating system and the runtime.', 'Choose PaaS: App Service and Azure SQL Database.'],
        ['The manager asks who protects the payroll data now.', 'Microsoft, because it runs the platform? No. Data and accounts stay yours in every model.', 'Keep control of who has access.'],
      ],
      end: 'first ask who wrote the app, then who patches the operating system. Data and accounts are always yours.',
    },
    recall: { id: 'az1', items: [
      ['Why is moving from a server room to Azure also a move from CapEx to OpEx?', 'You stop buying hardware up front. You pay for what you use, while you use it.'],
      ['When does a private cloud become a hybrid cloud?', 'When a live connection joins it to a public cloud, and you use both together.'],
      ['Your team has its own app and nobody to patch servers. Which service type fits, and why?', 'PaaS. Microsoft patches the operating system and runtime. You bring the code and the data.'],
      ['Which question tells scalability from elasticity?', 'Who reacts? Scalable means it can grow. Elastic means it adjusts by itself.'],
      ['What stays your responsibility in IaaS, PaaS, and SaaS?', 'Your data, and your accounts and identities. Microsoft never takes those over.'],
    ] },
  },
  'day-2': {
    start: {
      problem: 'A web shop runs on one virtual machine. On Friday night, its datacenter loses power, and the shop is offline until morning. What should have been built differently?',
      idea: 'Everything in Azure has a place: in a building, and in a hierarchy. The place decides two things:',
      points: ['<b>What can take it down:</b> a rack, a datacenter, or a region', '<b>Which rules reach it:</b> policies and roles flow down from above'],
      know: ['Predict what a rule set high in the hierarchy reaches', 'Choose between an availability set and availability zones', 'Explain why a stopped virtual machine can still cost money', 'Pick a compute service from the words in a question'],
    },
    askInherit: {
      q: 'A policy on a management group denies every region except West US. Far below it, the Owner of one resource group deploys a VM to East US. What happens?',
      o: [
        ['It is denied, because the policy flows down', true, 'A rule set at the top reaches every subscription, resource group, and resource below. The Owner role does not cancel it.'],
        ['It works, because an Owner has full control of the group', false, 'An Owner controls what is <b>inside</b> the group. Where was this rule set?'],
        ['It works, but the VM is moved to West US', false, 'Deny only says yes or no. It does not change the request. So which is it here?'],
      ],
    },
    apart: {
      title: 'How far apart must the machines be?', q: 'A clinic\'s booking app needs 99.99% uptime. Today it runs on one virtual machine. (A made-up case.)',
      rows: [
        ['One machine with a Premium SSD.', 'It has an SLA of 99.9%, so is that enough? No. If it fails, nothing takes over.', 'You need at least two.'],
        ['Two machines in an availability set.', 'They sit in different racks, but in <b>one</b> datacenter. If the building loses power, both stop.', 'That gives 99.95%. Keep going.'],
        ['Two machines in two availability zones.', 'Zones are physically separate datacenters. One can fail while the other keeps working.', 'That gives 99.99%. Choose this.'],
      ],
      end: 'name what may fail, a rack or a whole datacenter. Then place the copies farther apart than that.',
    },
    askStopped: {
      q: 'On Friday, you shut down Windows from inside a virtual machine. On Monday, the bill shows compute charges for the weekend. Why?',
      o: [
        ['Azure bills every virtual machine by the full week', false, 'There is no such rule. What does Azure still hold for you after you shut down Windows?'],
        ['The charges are for the disk', false, 'Storage is always charged, but this bill says compute. What did the shutdown not give back?'],
        ['Azure still kept the hardware reserved for it', true, 'A shutdown from inside leaves the machine allocated. Stop it in the portal or with the CLI, and it becomes <b>deallocated</b>.'],
      ],
    },
    askCompute: {
      q: 'Some code runs for a few seconds after each image upload. Some days, there are no uploads at all. Why is App Service a poor fit?',
      o: [
        ['It cannot run code that you wrote yourself', false, 'It can. It hosts your web apps and APIs. How often does <b>this</b> code run?'],
        ['It is always on, so it mostly waits', true, 'Azure Functions fits better. An event starts the code, and you pay for each run.'],
        ['You would have to patch its operating system', false, 'That is true of a virtual machine. App Service is PaaS, so who patches it?'],
      ],
    },
    askArc: {
      q: 'Forty servers run in another cloud and have to stay there. You want Azure Policy to check them. Why does Azure Arc fit, but not Azure Migrate?',
      o: [
        ['Azure Migrate works only with databases', false, 'It also moves servers and web apps. But what does moving do to a server that has to stay?'],
        ['Arc makes them Azure resources where they are', true, 'Azure Resource Manager then knows them, so policies, tags, and roles apply. Migrate would move them.'],
        ['Arc copies the servers into Azure first', false, 'Then they would exist twice. What does Azure need to know about a server to apply a policy to it?'],
      ],
    },
    recall: { id: 'az2', items: [
      ['What does an availability set protect against, and what do availability zones add?', ['The farther apart the copies, the bigger the failure they survive.', '<b>Set:</b> a rack fails, 99.95%', '<b>Zones:</b> a whole datacenter fails, 99.99%']],
      ['Why set a policy on a management group instead of on each subscription?', 'It flows down. One assignment reaches every subscription, resource group, and resource below.'],
      ['How do you stop paying for the compute of a virtual machine?', 'Deallocate it from the portal or the CLI. A shutdown from inside Windows is not enough. Storage is still charged.'],
      ['ACI or AKS: which words in a question decide it?', ['Ask how much has to be coordinated.', '<b>ACI:</b> simple, burst, dev/test, fastest startup', '<b>AKS:</b> production, microservices, orchestration']],
      ['Why is the portal not the layer that receives every request?', 'The portal, CLI, and PowerShell are clients. They all send their requests to Azure Resource Manager.'],
      ['Your company keeps servers in its own building. What does Azure Arc change, and what stays the same?', 'They appear in Azure, so policies, tags, and roles reach them. The servers do not move.'],
    ] },
  },
  'day-3': {
    start: {
      problem: 'A company moves its files and database to Azure. An auditor asks two things. Can anyone on the internet reach them? And do they survive the loss of a datacenter?',
      idea: 'Networking decides <b>who can reach</b> something. Redundancy decides <b>what it survives</b>. In both, start from what must not happen.',
      know: ['Choose between VPN Gateway and ExpressRoute', 'Explain why peering does not chain', 'Choose between a service endpoint and a private endpoint', 'Read a redundancy name such as RA-GZRS', 'Match a storage type or access tier to a need'],
    },
    askVpn: {
      q: 'VPN Gateway already encrypts traffic between an office and Azure. Why does a bank pay more for ExpressRoute?',
      o: [
        ['A VPN Gateway cannot connect an office to Azure', false, 'Site-to-site connections are what it is for. Compare the path that the traffic takes.'],
        ['Its traffic never crosses the public internet', true, 'A private, dedicated connection has predictable performance. It also meets strict compliance rules.'],
        ['It costs more, but it saves the bank an app firewall', false, 'Neither of the two filters web traffic. What lies between the office and Azure in each case?'],
      ],
    },
    askPeer: {
      q: 'VNet Hub is peered with VNet Sales, and also with VNet Lab. A machine in Sales cannot reach a machine in Lab. Why?',
      o: [
        ['Sales has not learned the route to Lab from Hub yet', false, 'Waiting will not help. Does a peering pass on what it knows about <b>other</b> peerings?'],
        ['A network security group is missing', false, 'A security group filters traffic that already has a path. Is there a path here?'],
        ['Peered networks can only reach PaaS services', false, 'That describes an endpoint. What are the two sides of a peering?'],
        ['There is no peering between Sales and Lab', true, 'Each peering joins exactly two networks. Sales knows only the addresses of Hub. Peer Sales with Lab, or route through a firewall in Hub.'],
      ],
    },
    askEndpoint: {
      q: 'A rule says that nobody may reach the database from the internet. Why is a service endpoint not enough?',
      o: [
        ['The database keeps its public endpoint', true, 'A service endpoint changes the <b>route</b>, not the address. A private endpoint gives the database a private IP, and then you can turn the public one off.'],
        ['Its traffic crosses the public internet', false, 'It takes the Azure backbone. Now look at the other end: which address does the database still have?'],
        ['It only connects two virtual networks', false, 'That describes peering. A service endpoint joins a subnet to a service. What stays the same on the service?'],
      ],
    },
    askArchive: {
      q: 'Backups are almost never read. But when one is needed, it must be back within minutes. Why is the Archive tier wrong, although it is the cheapest to store?',
      o: [
        ['Archive deletes data after 180 days', false, '180 days is the <b>minimum</b> time to keep it. What has to happen before you can read it?'],
        ['Archive keeps only one copy', false, 'The number of copies comes from the redundancy option, not from the tier. What does a tier change?'],
        ['An archived blob takes hours to get ready', true, 'It must be rehydrated before you can read it. The Cool and Cold tiers are also cheap, and you can read them directly.'],
      ],
    },
    letters: {
      title: 'Which redundancy option?', q: 'A store keeps its invoices in Azure, and a report reads them all day. (A made-up case.)',
      rows: [
        ['The invoices must survive the loss of a datacenter.', 'LRS keeps three copies, but all three are in <b>one</b> datacenter.', 'Cross out LRS.'],
        ['They must also survive the loss of the region.', 'ZRS uses three zones, but they are all in the same region.', 'Cross out ZRS. Look for a <b>G</b>, a second region.'],
        ['The report must keep running while the first region is down.', 'GRS has a copy far away, so the report can read that? No, not before a failover.', 'Look for <b>RA</b>, read access.'],
        ['If only one zone fails, nothing should have to switch regions.', 'RA-GRS keeps its local copies in one datacenter. A <b>Z</b> spreads them over zones.', 'Choose RA-GZRS.'],
      ],
      end: 'read the name in parts. Z: spread over zones. G: a second region. RA: read the second region at any time.',
    },
    askMove: {
      q: 'A film studio has 60 TB of video to move to Azure. Its internet line would need about two months. Why is AzCopy the wrong tool here?',
      o: [
        ['AzCopy cannot upload video', false, 'It copies any file or blob. What limits how fast the files arrive?'],
        ['AzCopy copies only between storage accounts', false, 'It also uploads from your own computer. Which part of the journey is the slow one?'],
        ['AzCopy has to use the same slow line', true, 'A better command does not make the line faster. Azure Data Box goes around it: the data travels on a shipped device.'],
      ],
    },
    recall: { id: 'az3', items: [
      ['What does each part of the name RA-GZRS tell you?', ['It holds six copies:', '<b>RA:</b> you can read the second region at any time', '<b>G:</b> copies in a second region', '<b>Z:</b> local copies in three zones']],
      ['A is peered with B, and B with C. Why can A not reach C?', 'Peering is not transitive. A knows only the addresses of B. A and C need their own peering, or a hub that routes.'],
      ['What do a service endpoint and a private endpoint do to a service\'s public address?', 'A service endpoint leaves it in place. With a private endpoint, you can turn it off.'],
      ['When is a network security group enough, and when do you need Azure Firewall?', 'A security group covers one subnet or network card. Azure Firewall inspects traffic for many VNets from one place.'],
      ['What do you give up for a cheaper access tier?', 'Reading costs more, and data must stay for a minimum time. Archive also needs hours before you can read it.'],
      ['Azure Migrate or Data Box: which words decide it?', ['One uses the network, the other goes around it.', '<b>Azure Migrate:</b> assess and move servers, databases, and web apps', '<b>Data Box:</b> many terabytes, slow or limited network']],
    ] },
  },
  'day-4': {
    start: {
      problem: 'An admin with the Owner role deletes the production database by mistake. The role was correct, and nobody was hacked. What could have stopped it?',
      idea: 'Each tool answers a <b>different question</b>. Find the question in the scenario, and the tool follows:',
      points: ['<b>Who may act?</b> Roles (RBAC)', '<b>What may exist, and how?</b> Azure Policy', '<b>May it be changed at all?</b> Resource locks', '<b>How is it doing?</b> The monitoring tools'],
      know: ['Choose between a role, a policy, and a lock', 'Say what Conditional Access can and cannot do', 'Tell Entra ID from AD DS', 'Match a cost or monitoring question to its tool'],
    },
    askAccess: {
      q: 'Conditional Access lets a user sign in. The user downloads a contract and emails it to a private address. Why does Conditional Access not stop that?',
      o: [
        ['It applies only to admins', false, 'It can apply to any user or group. At which moment does it check?'],
        ['It makes its decision at sign-in, and that is over', true, 'It has no say over a file that has left. Protection that travels with a document comes from Microsoft Purview.'],
        ['The risk score of the user was too low', false, 'A high score can block a sign-in. This user is already in, so what is left to check?'],
      ],
    },
    askContrib: {
      q: 'A Contributor creates a storage account, but cannot give a colleague access to it. Why?',
      o: [
        ['Giving access is a separate right', true, 'Owner has it, and so does User Access Administrator. So people who build things do not also hand out rights.'],
        ['A Contributor cannot manage what they create', false, 'They can create, change, and delete it. Which column of the role table is different?'],
        ['A resource lock blocks the change', false, 'A lock would stop an Owner too. Here, an Owner could do it. What does the Owner role have extra?'],
      ],
    },
    tool: {
      title: 'Role, policy, or lock?', q: 'A team lead sends four requests for one subscription. (A made-up case.)',
      rows: [
        ['Trainees may look at everything, but change nothing.', 'A ReadOnly lock? That would stop <b>everybody</b>. This is only about certain people.', 'Use a role: Reader.'],
        ['Nobody may create a machine outside West US.', 'A role can stop people from creating machines. But it knows nothing about regions.', 'Use Azure Policy with Deny.'],
        ['Nobody may delete the backup storage, not even admins.', 'Take the Owner role away from everybody? Someone has to have it.', 'Use a CanNotDelete lock.'],
        ['Every new machine needs the monitoring agent.', 'Audit would only list the machines without it.', 'Use Azure Policy with DeployIfNotExists.'],
      ],
      end: 'certain <b>people</b> means a role. What a resource must <b>look like</b> means a policy. Protecting something from <b>everybody</b> means a lock.',
    },
    askSpot: {
      q: 'A batch job runs at night, and can start over at any time. Why do Spot VMs suit it, but not a web shop?',
      o: [
        ['Spot VMs run only at night', false, 'They have no fixed hours. What can happen to one at any moment?'],
        ['Spot VMs need a commitment of one or three years', false, 'That is Reserved Instances. What do you accept in return for the discount on Spot VMs?'],
        ['Azure can take a Spot VM back at 30 seconds\' notice', true, 'The job just starts again. A shop would go offline, so the discount is not worth it.'],
      ],
    },
    askRca: {
      q: 'Azure had an outage last week. Your manager wants Microsoft\'s report on the cause. Why is Azure Monitor the wrong place to look?',
      o: [
        ['You have to write a KQL query first', false, 'KQL searches your own logs. Who writes the report on an Azure outage?'],
        ['Monitor watches your resources, not Microsoft\'s incidents', true, 'Service Health covers incidents and planned maintenance for your subscriptions and regions. The report on the cause appears there.'],
        ['Monitor shows only one resource at a time', false, 'It collects data from all your resources. But whose incident was this?'],
      ],
    },
    recall: { id: 'az4', items: [
      ['An Owner cannot delete a database. What is the likely reason, and what has to happen first?', 'A resource lock. It applies to every role, so someone must remove the lock first.'],
      ['Which question does RBAC answer, and which one does Azure Policy answer?', 'RBAC: who can do what. Azure Policy: what can be deployed, and how it must be set up.'],
      ['How does Entra ID differ from AD DS?', ['One is for cloud apps, the other for on-premises Windows.', '<b>Entra ID:</b> OAuth and OIDC, flat, run by Microsoft', '<b>AD DS:</b> Kerberos and LDAP, with OUs, on domain controllers that you run']],
      ['Which cost tool do you open before you build, and which one afterwards?', 'The Pricing Calculator estimates a new deployment. Cost Management + Billing analyzes what you already spend.'],
      ['Azure Status, Service Health, or Resource Health: how do you choose?', ['Ask how much of Azure the question is about.', '<b>Azure Status:</b> all of it', '<b>Service Health:</b> your subscriptions and regions', '<b>Resource Health:</b> one resource']],
      ['Which service watches cloud accounts, which one on-premises accounts, and which one devices?', ['Ask what is under attack.', '<b>Entra ID account:</b> Identity Protection', '<b>On-premises AD account:</b> Defender for Identity', '<b>Device:</b> Defender for Endpoint']],
    ] },
  },
  'day-5': {
    start: {
      problem: 'You know the services. But the exam question describes a company, and names none of them. Three of the answers look possible. Where do you begin?',
      idea: 'A question hides the service behind a <b>requirement</b>. Find the words that rule an answer out, before you look for the one you like.',
      know: ['Recall the SLA of each common setup', 'Work out the SLA of an app with several parts', 'Go from a requirement to a service', 'Say why each exam trap is wrong'],
    },
    composite: {
      title: 'What can the whole app promise?', q: 'An app uses App Service (99.95%) and one virtual machine (99.9%). Every request needs both. (A made-up case.)',
      rows: [
        ['99.95% and 99.9%, one after the other.', 'Is it the lower one, 99.9%? No. They can fail at different times, so the downtime adds up.', 'Multiply: 0.9995 × 0.999.'],
        ['The result is 99.85%.', 'That is lower than either part. One more part in the chain would lower it further.', 'Make the weakest part redundant instead.'],
        ['A second machine, in another zone.', 'Now the machines fail only if <b>both</b> zones fail. Together they give 99.99%.', 'Multiply again: 0.9995 × 0.9999 = 99.94%.'],
      ],
      end: 'if all parts are needed, multiply. If either part will do, the pair fails only when both fail.',
    },
    askSeries: {
      q: 'You put a cache between the app and its database. Every request has to pass through it. What happens to the composite SLA?',
      o: [
        ['It goes up, because there are more parts', false, 'More parts help when one can replace another. Can a request skip this cache?'],
        ['It stays the same if the cache has the best SLA', false, 'Even 99.99% is less than 1. What does multiplying by it do?'],
        ['It goes down, because one more part has to work', true, 'Every part in the chain is multiplied, and every factor is below 1. The app may get faster, but not more available.'],
      ],
    },
    askWords: {
      q: 'A question says: "Keep the data readable if the region fails, without a failover." Which words rule out GRS?',
      o: [
        ['"if the region fails"', false, 'GRS does keep copies in a second region. What can you not do with them yet?'],
        ['"without a failover"', true, 'With GRS, you can read the second region only after a failover. RA-GRS lets you read it at any time.'],
        ['"keep the data"', false, 'Every option keeps at least three copies. Which words ask for something extra?'],
      ],
    },
    askTags: {
      q: 'A resource group has the tag "cost center: 42". The machines in it do not show up in the cost report for 42. Why?',
      o: [
        ['Resources do not inherit tags from their group', true, 'Policies and roles flow down, but tags do not. An Azure Policy with the Modify effect can add the tag for you.'],
        ['Virtual machines cannot have tags', false, 'They can, up to 50 each. Where was this tag set?'],
        ['Tags have no effect on costs', false, 'Grouping costs is a common use for them. Which resources carry this tag?'],
      ],
    },
    recall: { id: 'az5', items: [
      ['Which setups give a virtual machine 99.9%, 99.95%, and 99.99%?', ['The farther apart the copies, the higher the number.', '<b>99.9%:</b> one machine with a Premium SSD', '<b>99.95%:</b> two in an availability set', '<b>99.99%:</b> two in different zones']],
      ['Why is the SLA of a chain lower than its weakest part?', 'All parts are needed, and they can fail at different times. So you multiply numbers that are all below 1.'],
      ['Which data transfer does Azure charge for?', 'Egress, the data that leaves Azure. Data coming in is free.'],
      ['Defender for Cloud or Azure Advisor: how do you choose?', 'Regulatory compliance and security posture: Defender for Cloud. Lower cost or better performance: Advisor.'],
      ['Functions and Logic Apps are both serverless. What decides between them?', 'In Functions you write code. In Logic Apps you design a workflow visually.'],
    ] },
  },
};
