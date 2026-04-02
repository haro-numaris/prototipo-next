import React, { useState } from 'react';
import { Tooltip, Popover, Switch } from 'antd';
import { Maximize, Layers, Route, Crosshair } from 'lucide-react';
import { useMonitoringStore } from '../../lib/monitoringStore';

const LabelsIcon = () => (
  <svg width="21" height="20" viewBox="0 0 21 20" fill="none">
    <path fillRule="evenodd" clipRule="evenodd"
      d="M4.41508 3.79492H18.1051C19.179 3.79492 20.0496 4.6655 20.0496 5.73942V14.5687C20.0496 15.6426 19.179 16.5132 18.1051 16.5132H4.41508C3.69697 16.5132 3.03732 16.1174 2.69939 15.4838L0.344969 11.0691C0.0399592 10.4972 0.0399572 9.81093 0.344969 9.23902L2.69939 4.82436C3.03732 4.19072 3.69697 3.79492 4.41508 3.79492ZM4.41508 5.18385C4.2099 5.18385 4.02143 5.29693 3.92488 5.47797L1.57046 9.89263C1.48331 10.056 1.48331 10.2521 1.57046 10.4155L3.92488 14.8302C4.02143 15.0112 4.2099 15.1243 4.41508 15.1243H18.1051C18.4119 15.1243 18.6607 14.8756 18.6607 14.5687V5.73942C18.6607 5.43259 18.4119 5.18385 18.1051 5.18385H4.41508ZM4.10175 10.1545C4.10175 9.60536 4.5469 9.1602 5.09602 9.1602C5.64514 9.1602 6.09029 9.60536 6.09029 10.1545C6.09029 10.7036 5.64514 11.1488 5.09602 11.1488C4.5469 11.1488 4.10175 10.7036 4.10175 10.1545ZM9.07259 9.1602C8.52361 9.1602 8.07858 9.60525 8.07858 10.1542C8.07858 10.7032 8.52361 11.1483 9.07259 11.1483H15.0367C15.5857 11.1483 16.0307 10.7032 16.0307 10.1542C16.0307 9.60525 15.5857 9.1602 15.0367 9.1602H9.07259Z"
      fill="currentColor"/>
  </svg>
);

const FitObjectsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M1.77215 16.9749L3.55073 15.1963L4.8037 16.4493L3.02512 18.2278H6.4557V20H0V13.5443H1.77215V16.9749Z" fill="currentColor"/>
    <path d="M14.5169 13.038C14.124 13.6211 13.6211 14.124 13.038 14.5169V13.038H14.5169Z" fill="currentColor"/>
    <path fillRule="evenodd" clipRule="evenodd" d="M17.5949 10.1266C18.9232 10.1266 20 11.2034 20 12.5316V17.5949C20 18.9232 18.9232 20 17.5949 20H12.5316C11.2034 20 10.1266 18.9232 10.1266 17.5949V12.5316C10.1266 11.2034 11.2034 10.1266 12.5316 10.1266H17.5949ZM12.5316 11.8987C12.1821 11.8987 11.8987 12.1821 11.8987 12.5316V17.5949C11.8987 17.9445 12.1821 18.2278 12.5316 18.2278H17.5949C17.9445 18.2278 18.2278 17.9445 18.2278 17.5949V12.5316C18.2278 12.1821 17.9445 11.8987 17.5949 11.8987H12.5316Z" fill="currentColor"/>
    <path d="M10 4.55696C12.6599 4.55696 14.8724 6.46531 15.3471 8.98734H13.528C13.0883 7.45265 11.676 6.32911 10 6.32911C7.97263 6.32911 6.32911 7.97263 6.32911 10C6.32911 11.676 7.45265 13.0883 8.98734 13.528V15.3471C6.46531 14.8724 4.55696 12.6599 4.55696 10C4.55696 6.99389 6.99389 4.55696 10 4.55696Z" fill="currentColor"/>
    <path d="M7.46835 0C8.79663 -5.80609e-08 9.87342 1.07678 9.87342 2.40506V3.41871C9.25837 3.43031 8.66394 3.52638 8.10127 3.69561V2.40506C8.10127 2.05552 7.8179 1.77215 7.46835 1.77215H2.40506C2.05552 1.77215 1.77215 2.05552 1.77215 2.40506V7.46835C1.77215 7.8179 2.05552 8.10127 2.40506 8.10127H3.6961C3.52685 8.66398 3.43081 9.25833 3.4192 9.87342H2.40506C1.07678 9.87342 1.63103e-08 8.79663 0 7.46835V2.40506C2.12037e-07 1.07678 1.07678 5.80609e-08 2.40506 0H7.46835Z" fill="currentColor"/>
    <path d="M9.87292 7.47132C9.87132 8.79725 8.79725 9.87132 7.47132 9.87292C7.53544 8.57586 8.57586 7.53544 9.87292 7.47132Z" fill="currentColor"/>
    <path d="M20 6.4557H18.2278V3.02512L16.4493 4.8037L15.1963 3.55073L16.9749 1.77215H13.5443V0H20V6.4557Z" fill="currentColor"/>
  </svg>
);

const FitZonesIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <g clipPath="url(#clip0_fit_zones)">
      <path d="M15 10C17.0239 11.0135 18.333 12.6269 18.333 14.4443C18.333 17.5126 14.6024 20 10 20C5.39763 20 1.66699 17.5126 1.66699 14.4443C1.66704 12.7028 2.86883 11.1485 4.75 10.1299L5.7627 11.4805C5.50088 11.6107 5.25701 11.7525 5.03223 11.9023C3.82222 12.709 3.33305 13.6409 3.33301 14.4443C3.33301 15.2478 3.82216 16.1796 5.03223 16.9863C6.23063 17.7852 7.98214 18.333 10 18.333C12.0179 18.333 13.7694 17.7852 14.9678 16.9863C16.1778 16.1796 16.667 15.2478 16.667 14.4443C16.6669 13.6409 16.1778 12.709 14.9678 11.9023C14.695 11.7205 14.3931 11.5527 14.0664 11.4004L15 10ZM10 3.88867C12.0251 3.88867 13.666 5.57961 13.666 7.66504C13.666 8.91581 13.3193 9.42641 11.6562 11.8662C11.3609 12.2995 11.0233 12.7934 10.6396 13.3633C11.2426 13.5148 11.6668 13.8748 11.667 14.2939C11.6667 14.8499 10.9203 15.3008 10 15.3008C9.07971 15.3008 8.3333 14.8499 8.33301 14.2939C8.33315 13.8748 8.75743 13.5148 9.36035 13.3633C8.97665 12.7934 8.63908 12.2995 8.34375 11.8662C6.68071 9.42641 6.33402 8.91581 6.33398 7.66504C6.33398 5.57961 7.97495 3.88867 10 3.88867ZM10 6.0918C9.15623 6.0918 8.47266 6.79611 8.47266 7.66504C8.47274 8.53389 9.15628 9.23828 10 9.23828C10.8437 9.23828 11.5273 8.53389 11.5273 7.66504C11.5273 6.79611 10.8438 6.0918 10 6.0918ZM6.94434 1.66699H2.84473L5.0332 3.85547L3.85547 5.0332L1.66699 2.84473V6.94434H0V0H6.94434V1.66699ZM20 6.94434H18.333V2.84473L16.1445 5.0332L14.9668 3.85547L17.1553 1.66699H13.0557V0H20V6.94434Z" fill="currentColor"/>
    </g>
    <defs>
      <clipPath id="clip0_fit_zones">
        <rect width="20" height="20" fill="white"/>
      </clipPath>
    </defs>
  </svg>
);

const ZoneFilterIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path fillRule="evenodd" clipRule="evenodd" d="M9.27509 11.3374C8.8401 10.6886 8.45828 10.1262 8.12349 9.63305C6.23851 6.85643 5.84443 6.27594 5.84443 4.85248C5.84443 2.47941 7.70493 0.555664 9.99999 0.555664C12.295 0.555664 14.1555 2.47941 14.1555 4.85248C14.1555 6.27594 13.7615 6.85643 11.8765 9.63306C11.5417 10.1262 11.1599 10.6886 10.7249 11.3374C11.4083 11.5098 11.8889 11.9188 11.8889 12.3958C11.8889 13.0286 11.0432 13.5416 9.99999 13.5416C8.95678 13.5416 8.1111 13.0286 8.1111 12.3958C8.1111 11.9188 8.59164 11.5098 9.27509 11.3374ZM9.99999 6.64282C10.9563 6.64282 11.7315 5.84126 11.7315 4.85248C11.7315 3.8637 10.9563 3.06214 9.99999 3.06214C9.04371 3.06214 8.26851 3.8637 8.26851 4.85248C8.26851 5.84126 9.04371 6.64282 9.99999 6.64282Z" fill="currentColor"/>
    <path d="M4.80271 7.37872L4.79053 7.38402C2.38659 8.42862 0.555542 10.2945 0.555542 12.6243C0.555542 14.501 1.75508 16.0852 3.45502 17.1614C5.16543 18.2442 7.4814 18.889 9.99999 18.889C12.5186 18.889 14.8345 18.2442 16.5449 17.1614C18.2449 16.0852 19.4444 14.501 19.4444 12.6243C19.4444 10.3779 17.739 8.56111 15.4697 7.50127C15.3839 7.46122 15.2972 7.42214 15.2094 7.38402L15.1973 7.37872L14.345 8.67126L14.6127 8.78762C14.6882 8.82041 14.7626 8.85394 14.836 8.8882C16.8562 9.8317 17.9333 11.2371 17.9333 12.6243C17.9333 13.7856 17.1878 14.9519 15.743 15.8665C14.3086 16.7746 12.2801 17.3612 9.99999 17.3612C7.71983 17.3612 5.69136 16.7746 4.25701 15.8665C2.81219 14.9519 2.06665 13.7856 2.06665 12.6243C2.06665 11.1857 3.22832 9.72575 5.38723 8.78762L5.65502 8.67126L4.80271 7.37872Z" fill="currentColor"/>
  </svg>
);

const EventMarkersIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="2" fill="none"/>
    <path d="M10 5V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="10" cy="14" r="1.25" fill="currentColor"/>
  </svg>
);

const StreetViewIcon = () => (
  <svg width="16" height="28" viewBox="0 0 16 28" fill="none">
    <path d="M7.94649 9.82171C10.6211 9.82171 12.7893 7.62304 12.7893 4.91085C12.7893 2.19866 10.6211 0 7.94649 0C5.27188 0 3.10368 2.19866 3.10368 4.91085C3.10368 7.62304 5.27188 9.82171 7.94649 9.82171Z" fill="#FCBE2C"/>
    <path d="M2.66391 10.7235C2.75727 10.4084 3.06653 10.1911 3.41663 10.2019L5.11037 10.2016C5.63552 10.2124 5.97237 10.7452 5.77981 11.2015L1.9287 20.388C1.78283 20.7357 1.36854 20.9204 0.989264 20.8008L0.522463 20.6596C0.137352 20.5455 -0.0785435 20.1652 0.0264867 19.8067L2.66391 10.7235Z" fill="#FCBE2C"/>
    <path d="M13.3393 10.7235C13.2458 10.4084 12.9362 10.1911 12.5858 10.2019H10.9164C10.3907 10.2128 10.0275 10.7452 10.2202 11.2015L14.0694 20.388C14.2154 20.7357 14.6301 20.9204 15.0097 20.8008L15.477 20.6596C15.8625 20.5455 16.0786 20.1652 15.9735 19.8067L13.3393 10.7235Z" fill="#FCBE2C"/>
    <path d="M3.71119 10.2016H4.54849L4.07004 15.2534L3.53177 16.4961L3.71119 10.2016Z" fill="#F1A42C"/>
    <path d="M12.2888 10.2016H11.4515L11.93 15.2534L12.4682 16.4961L12.2888 10.2016Z" fill="#F1A42C"/>
    <path d="M3.90635 10.2016L4.19004 27.5731C4.19391 27.81 4.38441 28 4.61807 28H6.89379C6.96435 28 7.0222 27.9305 7.0222 27.8589L7.42912 20.9946C7.44074 20.7504 7.66164 20.5605 7.91742 20.5605C8.1732 20.5605 8.3941 20.7504 8.40573 20.9946L8.81264 27.8589C8.81264 27.9313 8.86967 28 8.94101 28H11.2749C11.5086 28 11.6991 27.81 11.7029 27.5731L11.9866 10.2016H3.90635Z" fill="#FCBE2C"/>
    <path d="M8.37611 14.7635C8.16737 15.1092 7.67209 15.1092 7.46336 14.7635L5.20772 11.0275C4.98942 10.6659 5.24601 10.2016 5.6641 10.2016H10.1754C10.5935 10.2016 10.85 10.6659 10.6317 11.0275L8.37611 14.7635Z" fill="#E58A2D"/>
  </svg>
);

const ZoomInIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M6.5625 9.6875H11.5625C11.9077 9.6875 12.1875 9.40768 12.1875 9.0625C12.1875 8.71732 11.9077 8.4375 11.5625 8.4375H6.5625C6.21732 8.4375 5.9375 8.71732 5.9375 9.0625C5.9375 9.40768 6.21732 9.6875 6.5625 9.6875Z" fill="currentColor"/>
    <path d="M8.4375 6.5625V11.5625C8.4375 11.9077 8.71732 12.1875 9.0625 12.1875C9.40768 12.1875 9.6875 11.9077 9.6875 11.5625V6.5625C9.6875 6.21732 9.40768 5.9375 9.0625 5.9375C8.71732 5.9375 8.4375 6.21732 8.4375 6.5625Z" fill="currentColor"/>
    <path fillRule="evenodd" clipRule="evenodd" d="M9.0625 1.875C9.0625 1.875 10.5244 1.875 11.8604 2.44009C11.8604 2.44009 13.1504 2.98569 14.1448 3.98017C14.1448 3.98017 15.1393 4.97465 15.6849 6.26461C15.6849 6.26461 16.25 7.60062 16.25 9.0625C16.25 9.0625 16.25 10.5244 15.6849 11.8604C15.6849 11.8604 15.1393 13.1504 14.1448 14.1448C14.1448 14.1448 13.1504 15.1393 11.8604 15.6849C11.8604 15.6849 10.5244 16.25 9.0625 16.25C9.0625 16.25 7.60062 16.25 6.26461 15.6849C6.26461 15.6849 4.97465 15.1393 3.98017 14.1448C3.98017 14.1448 2.98569 13.1504 2.44009 11.8604C2.44009 11.8604 1.875 10.5244 1.875 9.0625C1.875 9.0625 1.875 7.60062 2.44009 6.26461C2.44009 6.26461 2.98569 4.97465 3.98017 3.98017C3.98017 3.98017 4.97465 2.98569 6.26461 2.44009C6.26461 2.44009 7.60062 1.875 9.0625 1.875ZM9.0625 3.125C9.0625 3.125 7.86341 3.125 6.77306 3.58614C6.77306 3.58614 5.72131 4.03054 4.91342 4.83842C4.91342 4.83842 4.10554 5.64631 3.66114 6.69806C3.66114 6.69806 3.2 7.78841 3.2 8.9875C3.2 8.9875 3.125 7.86341 3.125 9.0625C3.125 9.0625 3.125 10.2616 3.58614 11.3519C3.58614 11.3519 4.03054 12.4037 4.83842 13.2116C4.83842 13.2116 5.64631 14.0195 6.69806 14.4639C6.69806 14.4639 7.78841 14.925 8.9875 14.925C8.9875 14.925 7.86341 15 9.0625 15C9.0625 15 10.2616 15 11.3519 14.5389C11.3519 14.5389 12.4037 14.0945 13.2116 13.2866C13.2116 13.2866 14.0195 12.4787 14.4639 11.4269C14.4639 11.4269 14.925 10.3366 14.925 9.1375C14.925 9.1375 15 10.2616 15 9.0625C15 9.0625 15 7.86341 14.5389 6.77306C14.5389 6.77306 14.0945 5.72131 13.2866 4.91342C13.2866 4.91342 12.4787 4.10554 11.4269 3.66114C11.4269 3.66114 10.3366 3.2 9.1375 3.2C9.1375 3.2 10.2616 3.125 9.0625 3.125Z" fill="currentColor"/>
    <path d="M17.0578 17.9416C17.175 18.0589 17.3343 18.125 17.5 18.125C17.6658 18.125 17.8248 18.0592 17.942 17.942C18.0592 17.8248 18.125 17.6658 18.125 17.5C18.125 17.3343 18.0592 17.1753 17.942 17.0581L14.1452 13.2613C14.0279 13.144 13.8689 13.0782 13.7032 13.0782C13.5374 13.0782 13.3782 13.1437 13.2609 13.2609C13.1437 13.3782 13.0782 13.5374 13.0782 13.7032C13.0782 13.8689 13.144 14.0279 13.2612 14.1451L17.0578 17.9416Z" fill="currentColor"/>
  </svg>
);

const ZoomOutIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M6.5625 9.6875H11.5625C11.9077 9.6875 12.1875 9.40768 12.1875 9.0625C12.1875 8.71732 11.9077 8.4375 11.5625 8.4375H6.5625C6.21732 8.4375 5.9375 8.71732 5.9375 9.0625C5.9375 9.40768 6.21732 9.6875 6.5625 9.6875Z" fill="currentColor"/>
    <path fillRule="evenodd" clipRule="evenodd" d="M9.0625 1.875C9.0625 1.875 10.5244 1.875 11.8604 2.44009C11.8604 2.44009 13.1504 2.98569 14.1448 3.98017C14.1448 3.98017 15.1393 4.97465 15.6849 6.26461C15.6849 6.26461 16.25 7.60062 16.25 9.0625C16.25 9.0625 16.25 10.5244 15.6849 11.8604C15.6849 11.8604 15.1393 13.1504 14.1448 14.1448C14.1448 14.1448 13.1504 15.1393 11.8604 15.6849C11.8604 15.6849 10.5244 16.25 9.0625 16.25C9.0625 16.25 7.60062 16.25 6.26461 15.6849C6.26461 15.6849 4.97465 15.1393 3.98017 14.1448C3.98017 14.1448 2.98569 13.1504 2.44009 11.8604C2.44009 11.8604 1.875 10.5244 1.875 9.0625C1.875 9.0625 1.875 7.60062 2.44009 6.26461C2.44009 6.26461 2.98569 4.97465 3.98017 3.98017C3.98017 3.98017 4.97465 2.98569 6.26461 2.44009C6.26461 2.44009 7.60062 1.875 9.0625 1.875ZM9.0625 3.125C9.0625 3.125 7.86341 3.125 6.77306 3.58614C6.77306 3.58614 5.72131 4.03054 4.91342 4.83842C4.91342 4.83842 4.10554 5.64631 3.66114 6.69806C3.66114 6.69806 3.2 7.78841 3.2 8.9875C3.2 8.9875 3.125 7.86341 3.125 9.0625C3.125 9.0625 3.125 10.2616 3.58614 11.3519C3.58614 11.3519 4.03054 12.4037 4.83842 13.2116C4.83842 13.2116 5.64631 14.0195 6.69806 14.4639C6.69806 14.4639 7.78841 14.925 8.9875 14.925C8.9875 14.925 7.86341 15 9.0625 15C9.0625 15 10.2616 15 11.3519 14.5389C11.3519 14.5389 12.4037 14.0945 13.2116 13.2866C13.2116 13.2866 14.0195 12.4787 14.4639 11.4269C14.4639 11.4269 14.925 10.3366 14.925 9.1375C14.925 9.1375 15 10.2616 15 9.0625C15 9.0625 15 7.86341 14.5389 6.77306C14.5389 6.77306 14.0945 5.72131 13.2866 4.91342C13.2866 4.91342 12.4787 4.10554 11.4269 3.66114C11.4269 3.66114 10.3366 3.2 9.1375 3.2C9.1375 3.2 10.2616 3.125 9.0625 3.125Z" fill="currentColor"/>
    <path d="M17.0578 17.9416C17.175 18.0589 17.3343 18.125 17.5 18.125C17.6658 18.125 17.8248 18.0592 17.942 17.942C18.0592 17.8248 18.125 17.6658 18.125 17.5C18.125 17.3343 18.0592 17.1753 17.942 17.0581L14.1452 13.2613C14.0279 13.144 13.8689 13.0782 13.7032 13.0782C13.5374 13.0782 13.3782 13.1437 13.2609 13.2609C13.1437 13.3782 13.0782 13.5374 13.0782 13.7032C13.0782 13.8689 13.144 14.0279 13.2612 14.1451L17.0578 17.9416Z" fill="currentColor"/>
  </svg>
);

const CheckIcon = () => (
  <svg className="w-3 h-3 text-white" viewBox="0 0 16 16" fill="none" width="12" height="12">
    <path d="M3.333 8.667L6.5 11.5l6.167-7"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface ToolbarButtonProps {
  icon: React.ReactNode;
  tooltip: string;
  active?: boolean;
  onClick?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  isOnly?: boolean;
  hasIndicator?: boolean;
  testId: string;
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  icon, tooltip, active, onClick, isFirst, isLast, isOnly, hasIndicator, testId,
}) => {
  const [pressed, setPressed] = useState(false);

  const borderRadius = isOnly
    ? '12px'
    : isFirst
      ? '12px 12px 0 0'
      : isLast
        ? '0 0 12px 12px'
        : '0';

  return (
    <Tooltip title={tooltip} placement="left" color="#1F1F1F" mouseEnterDelay={2}
      styles={{ body: { fontSize: 14 } }}>
      <div
        data-testid={testId}
        onClick={onClick}
        onMouseDown={() => setPressed(true)}
        onMouseUp={() => setTimeout(() => setPressed(false), 120)}
        style={{
          width: 48,
          height: 48,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: active ? '#1867FF' : '#FFFFFF',
          color: active ? '#FFFFFF' : '#1867FF',
          cursor: 'pointer',
          borderRadius,
          borderBottom: !isLast && !isOnly ? '1px solid #f0f0f0' : 'none',
          transition: 'transform 150ms ease, box-shadow 150ms ease, background-color 150ms ease',
          transform: pressed ? 'scale(0.96)' : 'scale(1)',
          position: 'relative',
        }}
        onMouseEnter={e => {
          if (!active) e.currentTarget.style.background = '#F9FAFB';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = active ? '#1867FF' : '#FFFFFF';
          setPressed(false);
        }}
      >
        {icon}
        {hasIndicator && (
          <div style={{
            position: 'absolute', top: 4, right: 4,
            width: 8, height: 8, borderRadius: '50%', background: '#36CFC9',
          }} />
        )}
      </div>
    </Tooltip>
  );
};

interface PopoverButtonProps {
  icon: React.ReactNode;
  tooltip: string;
  content: React.ReactNode;
  isFirst?: boolean;
  isLast?: boolean;
  isOnly?: boolean;
  hasIndicator?: boolean;
  testId: string;
}

const PopoverButton: React.FC<PopoverButtonProps> = ({
  icon, tooltip, content, isFirst, isLast, isOnly, hasIndicator, testId,
}) => {
  const [open, setOpen] = useState(false);

  const borderRadius = isOnly
    ? '12px'
    : isFirst
      ? '12px 12px 0 0'
      : isLast
        ? '0 0 12px 12px'
        : '0';

  return (
    <Popover content={content} trigger="click" placement="left" open={open} onOpenChange={setOpen}
      arrow={false}
      styles={{
        body: {
          padding: 0, background: 'transparent', boxShadow: 'none',
          overflow: 'visible', border: 0, borderWidth: 0, borderColor: 'transparent', borderRadius: 20,
        },
        root: { border: 0, borderWidth: 0, borderColor: 'transparent' },
      }}
      align={{ offset: [-12, 0] }}
    >
      <Tooltip title={!open ? tooltip : undefined} placement="left" color="#1F1F1F" mouseEnterDelay={2}
        styles={{ body: { fontSize: 14 } }}>
        <div
          data-testid={testId}
          style={{
            width: 48, height: 48,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: '#FFFFFF', color: '#1867FF', cursor: 'pointer',
            borderRadius,
            borderBottom: !isLast && !isOnly ? '1px solid #f0f0f0' : 'none',
            boxShadow: open ? 'inset 0 0 0 2px #1867FF' : 'none',
            transition: 'transform 150ms ease, box-shadow 150ms ease, background-color 150ms ease',
            position: 'relative',
          }}
          onMouseEnter={e => { if (!open) e.currentTarget.style.background = '#F9FAFB'; }}
          onMouseLeave={e => { if (!open) e.currentTarget.style.background = '#FFFFFF'; }}
        >
          {icon}
          {hasIndicator && (
            <div style={{
              position: 'absolute', top: 4, right: 4,
              width: 8, height: 8, borderRadius: '50%', background: '#36CFC9',
            }} />
          )}
        </div>
      </Tooltip>
    </Popover>
  );
};

const LayersCheckbox: React.FC<{ label: string; checked: boolean; onChange: (v: boolean) => void }> = ({ label, checked, onChange }) => (
  <button
    onClick={() => onChange(!checked)}
    style={{
      width: '100%', padding: '8px 16px',
      display: 'flex', alignItems: 'center', gap: 12,
      background: 'transparent', border: 'none', cursor: 'pointer',
      fontSize: 14, color: 'rgba(0,0,0,0.85)',
      fontFamily: "'Source Sans 3', sans-serif",
    }}
    onMouseEnter={e => { e.currentTarget.style.background = '#f9fafb'; }}
    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
  >
    <div style={{
      width: 16, height: 16, borderRadius: 4,
      border: checked ? '1px solid #1867FF' : '1px solid #d9d9d9',
      background: checked ? '#1867FF' : '#ffffff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0, transition: 'all 0.15s',
    }}>
      {checked && <CheckIcon />}
    </div>
    <span>{label}</span>
  </button>
);

const MapToolbar: React.FC = () => {
  const {
    showVehicles, showEvents, showZones,
    setShowVehicles, setShowEvents, setShowZones,
    showEventLabels, showUnitLabels, showZoneLabels,
    setShowEventLabels, setShowUnitLabels, setShowZoneLabels,
    showTrail, setShowTrail, followUnit, setFollowUnit,
  } = useMonitoringStore();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [streetViewActive, setStreetViewActive] = useState(false);

  const layersContent = (
    <div style={{
      minWidth: 232, borderRadius: 12, background: '#ffffff',
      boxShadow: '0px 2px 8px rgba(0,0,0,0.15)', border: '1px solid #f0f0f0',
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '12px 16px', borderBottom: '1px solid #f0f0f0',
        fontSize: 14, color: 'rgba(0,0,0,0.85)', fontWeight: 500,
        fontFamily: "'Source Sans 3', sans-serif",
      }}>
        Mostrar en mapa
      </div>
      <div style={{ padding: '4px 0' }}>
        <LayersCheckbox label="Vehículos" checked={showVehicles} onChange={setShowVehicles} />
        <LayersCheckbox label="Eventos" checked={showEvents} onChange={setShowEvents} />
        <LayersCheckbox label="Zonas" checked={showZones} onChange={setShowZones} />
      </div>
    </div>
  );

  const labelsContent = (
    <div style={{
      minWidth: 232, borderRadius: 12, background: '#ffffff',
      boxShadow: '0px 2px 8px rgba(0,0,0,0.15)', border: '1px solid #f0f0f0',
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '12px 16px', borderBottom: '1px solid #f0f0f0',
        fontSize: 14, color: 'rgba(0,0,0,0.85)', fontWeight: 500,
        fontFamily: "'Source Sans 3', sans-serif",
      }}>
        Mostrar nombre
      </div>
      <div style={{ padding: '4px 0' }}>
        <LayersCheckbox label="Eventos" checked={showEventLabels} onChange={setShowEventLabels} />
        <LayersCheckbox label="Unidades" checked={showUnitLabels} onChange={setShowUnitLabels} />
        <LayersCheckbox label="Zonas" checked={showZoneLabels} onChange={setShowZoneLabels} />
      </div>
    </div>
  );

  const groupStyle: React.CSSProperties = {
    overflow: 'hidden',
    borderRadius: 12,
    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
    background: '#ffffff',
  };

  return (
    <>
      <div style={{
        position: 'absolute', right: 16, top: 16, zIndex: 1000,
        pointerEvents: 'none',
      }}>
        <div style={{ pointerEvents: 'auto', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-end' }}>
          <div style={groupStyle}>
            <ToolbarButton icon={<Maximize size={24} />} tooltip="Pantalla completa"
              active={isFullscreen} onClick={() => setIsFullscreen(!isFullscreen)}
              testId="button-fullscreen" isOnly />
          </div>
          <div style={groupStyle}>
            <PopoverButton icon={<Layers size={24} />} tooltip="Mostrar objetos" content={layersContent} testId="button-layers" isOnly />
          </div>
          <div style={groupStyle}>
            <PopoverButton icon={<LabelsIcon />} tooltip="Mostrar nombre" content={labelsContent} testId="button-labels" isFirst />
            <ToolbarButton icon={<Route size={24} />} tooltip="Mostrar estela" active={showTrail} onClick={() => setShowTrail(!showTrail)} testId="button-trail" isLast />
          </div>
          <div style={groupStyle}>
            <PopoverButton icon={<ZoneFilterIcon />} tooltip="Mostrar zonas"
              content={<div style={{ padding: 12, fontSize: 13, fontFamily: "'Source Sans 3', sans-serif" }}>Filtro de zonas</div>}
              testId="button-zone-filter" isOnly />
          </div>
          <div style={groupStyle}>
            <PopoverButton icon={<EventMarkersIcon />} tooltip="Mostrar detalles"
              content={<div style={{ padding: 12, fontSize: 13, fontFamily: "'Source Sans 3', sans-serif" }}>Marcadores de evento</div>}
              testId="button-event-markers" isOnly />
          </div>
        </div>
      </div>
      <div style={{
        position: 'absolute', right: 16, bottom: 16, zIndex: 1000,
        pointerEvents: 'none',
      }}>
        <div style={{ pointerEvents: 'auto', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-end' }}>
          <div style={groupStyle}>
            <ToolbarButton icon={<Crosshair size={24} />} tooltip="Seguir unidad" active={followUnit} onClick={() => setFollowUnit(!followUnit)} testId="button-follow-unit" isFirst />
            <ToolbarButton icon={<FitObjectsIcon />} tooltip="Centrar todos los objetos" testId="button-fit-objects" />
            <ToolbarButton icon={<FitZonesIcon />} tooltip="Centrar zonas" testId="button-fit-zones" isLast />
          </div>
          <div style={groupStyle}>
            <ToolbarButton icon={<ZoomInIcon />} tooltip="Acercar" testId="button-zoom-in" isFirst />
            <ToolbarButton icon={<ZoomOutIcon />} tooltip="Alejar" testId="button-zoom-out" isLast />
          </div>
          <div style={groupStyle}>
            <ToolbarButton icon={<StreetViewIcon />} tooltip="Street View"
              active={streetViewActive} onClick={() => setStreetViewActive(!streetViewActive)}
              testId="button-street-view" isOnly />
          </div>
        </div>
      </div>
    </>
  );
};

export default MapToolbar;
