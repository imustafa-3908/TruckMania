export const FLEET_ROLES = ['fleet_company', 'dispatcher', 'trucks', 'admin'];

export const ROLE_META = {
  shipper: {
    label: 'Shipper',
    eyebrow: 'SHIPPER CONTROL TOWER',
    title: 'Move freight without the follow-up.',
    sub: 'One clean view from quote to delivery. Post a lane, choose your carrier, and keep every mile visible.',
  },
  fleet_company: {
    label: 'Fleet company',
    eyebrow: 'FLEET CONTROL TOWER',
    title: 'Keep every truck earning.',
    sub: 'Manage loads, drivers, and maintenance from one operational surface built for the road.',
  },
  dispatcher: {
    label: 'Dispatcher',
    eyebrow: 'DISPATCH CONTROL TOWER',
    title: 'See the whole board. Move the next load.',
    sub: 'Keep lanes, drivers, and truck health in sync without losing the human detail.',
  },
  driver: {
    label: 'Driver',
    eyebrow: 'DRIVER ROADBOOK',
    title: 'Your next lane is already in motion.',
    sub: 'See the loads that fit your route, your truck, and your day.',
  },
  trucks: {
    label: 'Truck operator',
    eyebrow: 'TRUCK OPERATIONS',
    title: 'Make every unit count.',
    sub: 'Stay ahead of service windows, assignments, and the next open load.',
  },
  admin: {
    label: 'Admin',
    eyebrow: 'PLATFORM PULSE',
    title: 'Keep the network moving.',
    sub: 'A clear read on the people, fleets, and loads powering TruckMania.',
  },
};

export const INDUSTRIES = [
  'FMCG',
  'Agriculture',
  'Chemicals',
  'Construction',
  'Tires',
  'Furniture',
  'Pharma',
  'Shoes',
];
