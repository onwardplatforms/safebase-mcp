import type { ToolDefinition } from "../types.js";
export type { ToolDefinition };

// Accounts
import getAccounts from "./get-accounts.js";
import createAccount from "./create-account.js";
import getAccountById from "./get-account-by-id.js";
import deleteAccount from "./delete-account.js";
import editAccount from "./edit-account.js";
import getAccountPageUrl from "./get-account-page-url.js";

// Account Members
import searchAccountMembers from "./search-account-members.js";
import addAccountMembers from "./add-account-members.js";
import deleteAccountMembers from "./delete-account-members.js";
import notifyAccountMembers from "./notify-account-members.js";

// Knowledge Base
import searchKnowledgeBase from "./search-knowledge-base.js";
import createKbEntry from "./create-kb-entry.js";
import updateKbEntry from "./update-kb-entry.js";

// Requests
import getAccessRequests from "./get-access-requests.js";
import approveAccessRequest from "./approve-access-request.js";
import declineAccessRequest from "./decline-access-request.js";

// Organization
import getOrganization from "./get-organization.js";
import getOrganizationNdaSettings from "./get-organization-nda-settings.js";
import getOrganizationSettings from "./get-organization-settings.js";
import getOrganizationMemberMe from "./get-organization-member-me.js";

// Portals
import getPortalProducts from "./get-portal-products.js";

// Questionnaires
import uploadQuestionnaire from "./upload-questionnaire.js";
import getCompletedQuestionnaire from "./get-completed-questionnaire.js";

// Products
import getProducts from "./get-products.js";

// Trust Center Updates
import listTopics from "./list-topics.js";
import createTopic from "./create-topic.js";
import getTopicById from "./get-topic-by-id.js";
import updateTopic from "./update-topic.js";
import deleteTopic from "./delete-topic.js";
import createUpdate from "./create-update.js";
import getUpdateById from "./get-update-by-id.js";
import editUpdate from "./edit-update.js";
import deleteUpdate from "./delete-update.js";

export const tools: ToolDefinition[] = [
  // Accounts
  getAccounts,
  createAccount,
  getAccountById,
  deleteAccount,
  editAccount,
  getAccountPageUrl,

  // Account Members
  searchAccountMembers,
  addAccountMembers,
  deleteAccountMembers,
  notifyAccountMembers,

  // Knowledge Base
  searchKnowledgeBase,
  createKbEntry,
  updateKbEntry,

  // Requests
  getAccessRequests,
  approveAccessRequest,
  declineAccessRequest,

  // Organization
  getOrganization,
  getOrganizationNdaSettings,
  getOrganizationSettings,
  getOrganizationMemberMe,

  // Portals
  getPortalProducts,

  // Questionnaires
  uploadQuestionnaire,
  getCompletedQuestionnaire,

  // Products
  getProducts,

  // Trust Center Updates
  listTopics,
  createTopic,
  getTopicById,
  updateTopic,
  deleteTopic,
  createUpdate,
  getUpdateById,
  editUpdate,
  deleteUpdate,
];
