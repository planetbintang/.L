import test from "node:test";
import assert from "node:assert/strict";
import { createIRCMessageStore } from "../reic/irc/message-store.mjs";
import { createIRCAuditLog } from "../reic/irc/audit-log.mjs";
import { createIRCMessageFilter } from "../reic/irc/message-filter.mjs";
test("message store membatasi retensi dan mengekspor snapshot",()=>{const s=createIRCMessageStore({maxMessages:2});for(let i=0;i<3;i++)s.append({id:String(i),channel:"#x",text:"pesan"});assert.equal(s.size,2);const t=createIRCMessageStore();t.import(s.export());assert.equal(t.size,2);});
test("audit log mencatat event dan menolak jenis invalid",()=>{const a=createIRCAuditLog({clock:()=>0});a.record("message.sent","B",{channel:"#x"});assert.equal(a.list()[0].actor,"B");assert.throws(()=>a.record("BAD TYPE","B"));});
test("filter menolak istilah dan tautan berlebihan",()=>{const f=createIRCMessageFilter({blockedTerms:["spam"],maxLinks:1});assert.equal(f.inspect("pesan biasa").allowed,true);assert.equal(f.inspect("spam").allowed,false);assert.equal(f.inspect("https://a.test https://b.test").allowed,false);});
