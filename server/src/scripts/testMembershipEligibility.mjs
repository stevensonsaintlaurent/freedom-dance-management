import assert from 'node:assert/strict';
import {isSelfServicePlan} from '../services/membershipEligibility.js';
const base={type:'INDIVIDUAL',maxMembers:1,priceCents:7900,classesPerPeriod:4,classesPerWeek:1,benefits:[]};
const cases=[[{},true],[{unlimitedClasses:true,classesPerPeriod:0,classesPerWeek:0},true],[{type:'INSTRUCTOR'},false],[{maxMembers:2},false],[{commitmentMonths:3},false],[{priceCents:0},false],[{privateLessonMinutesPerPeriod:60},false],[{studioMinutesPerWeek:120},false],[{benefits:['Selected days']},false],[{benefits:['Social access']},false],[{classesPerPeriod:0,classesPerWeek:0},false],[{benefits:null},false]];
for(const [patch,expected] of cases) assert.equal(isSelfServicePlan({...base,...patch}),expected,JSON.stringify(patch));
console.log(`${cases.length}/${cases.length} eligibility tests passed`);
