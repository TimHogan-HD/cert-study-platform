// Cmdlets of the practice console for the meeting and event lessons of MS-700. They work on the practice company in ctx.t; what they
// need beyond it lives in ctx.t.store.meetings.
import { addPolicies, addConfigs, POLICY } from './cmds.js';
const ONOFF = ['Enabled', 'Disabled'], PUBLISH = ['None', 'InviteOnly', 'EveryoneInCompanyIncludingGuests', 'Everyone'];

/* ---------- meetings (lesson 3.1a) ---------- */
// The basic meeting policy is in cmds.js. These settings join it, with the defaults that Microsoft documents.
const [meeting, values] = POLICY.TeamsMeetingPolicy;
addPolicies({
  TeamsMeetingPolicy: [{ ...meeting, Copilot: 'EnabledWithTranscript', AllowWatermarkForCameraVideo: true, AllowWatermarkForScreenSharing: true, ExplicitRecordingConsent: 'Disabled' }, { ...values, Copilot: ['Enabled', 'EnabledWithTranscript', 'EnabledWithTranscriptDefaultOn', 'Disabled'], ExplicitRecordingConsent: ONOFF }],
  TeamsMeetingBrandingPolicy: [{ EnableMeetingBackgroundImages: false, EnableMeetingOptionsThemeOverride: false }, {}],
  /* ---------- events (lesson 3.1b) ---------- */
  TeamsEventsPolicy: [{ AllowWebinars: 'Enabled', EventAccessType: 'Everyone', AllowTownhalls: 'Enabled', TownhallEventAttendeeAccess: 'Everyone', AllowEmailEditing: 'Enabled', AllowedQuestionTypesInRegistrationForm: 'AllQuestions', AllowedWebinarTypesForRecordingPublish: 'Everyone', AllowedTownhallTypesForRecordingPublish: 'Everyone', TownhallChatExperience: 'Optimized', RecordingForWebinar: 'Enabled', RecordingForTownhall: 'Enabled', TranscriptionForWebinar: 'Enabled', TranscriptionForTownhall: 'Enabled', UseMicrosoftECDN: true, BroadcastPremiumApps: 'Enabled', TownhallMaxResolution: 'MicrosoftManaged', HighBitrateForTownhall: 'Disabled', AllowEngagementReport: 'Enabled' },
    { AllowWebinars: ONOFF, AllowTownhalls: ONOFF, AllowEmailEditing: ONOFF, RecordingForWebinar: ONOFF, RecordingForTownhall: ONOFF, TranscriptionForWebinar: ONOFF, TranscriptionForTownhall: ONOFF, BroadcastPremiumApps: ONOFF, HighBitrateForTownhall: ONOFF,
      EventAccessType: ['Everyone', 'EveryoneInCompanyExcludingGuests', 'EveryoneInCompany'], TownhallEventAttendeeAccess: ['Everyone', 'EveryoneInOrganizationAndGuests', 'EveryoneInOrganization'], AllowedQuestionTypesInRegistrationForm: ['DefaultOnly', 'DefaultAndPredefinedOnly', 'AllQuestions'],
      AllowedWebinarTypesForRecordingPublish: PUBLISH, AllowedTownhallTypesForRecordingPublish: PUBLISH, TownhallChatExperience: ['Optimized', 'None'], TownhallMaxResolution: ['Max720p', 'Max1080p', 'MicrosoftManaged'], AllowEngagementReport: ['Enabled', 'Disabled', 'ForceEnabled', 'ForceDisabled'] }],
});
// The organization-wide meeting settings are in cmds.js too. These are the ones that brand the invitation, and app use by anonymous people.
addConfigs({ TeamsMeetingConfiguration: [{ DisableAnonymousJoin: false, DisableAppInteractionForAnonymousUsers: false, EnableQoS: false, ClientMediaPortRangeEnabled: false, ClientAudioPort: 50000, ClientAudioPortRange: 20, ClientVideoPort: 50020, ClientVideoPortRange: 20, ClientAppSharingPort: 50040, ClientAppSharingPortRange: 20, LogoURL: '', LegalURL: '', HelpURL: '', CustomFooterText: '' }, {}] });
